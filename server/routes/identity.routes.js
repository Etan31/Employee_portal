import express from 'express';
import { logger } from '../utils/logger.js';
import { isUndoRevision, UNDO_SECONDS } from '../../shared/undoCountdown.js';

// Redirects come only from server configuration. Supabase puts credentials in
// the URL fragment, so leave the portal's hash route out of the redirect URL.
function recoveryPath(redirect) {
  if (!redirect) return '/auth/v1/recover'; // Supabase's configured Site URL
  if (!URL.canParse(redirect)) return null;
  const url = new URL(redirect);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null;
  if (url.hash || url.username || url.password || url.search || url.pathname !== '/') return null;
  return '/auth/v1/recover?redirect_to=' + encodeURIComponent(url.href);
}

// These are the only Supabase operations required for the account flows.
// Supply a publishable key server-side. Database authorization still runs as the user.
export function identityRouter({
  projectUrl = process.env.SUPABASE_URL,
  publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY,
  recoveryRedirect = process.env.PASSWORD_RESET_REDIRECT_URL?.trim() ||
    process.env.CLIENT_URL?.trim() || process.env.INVITATION_REDIRECT_URL?.trim() ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:5173/' : undefined),
  request = fetch,
} = {}) {
  const upstreamKey = publishableKey?.trim();
  const resetPath = recoveryPath(recoveryRedirect);
  const hasPublishableKey = upstreamKey?.startsWith('sb_publishable_');
  if (!projectUrl) logger.warn('Set SUPABASE_URL to enable the identity gateway.');
  if (!hasPublishableKey) {
    logger.warn(upstreamKey
      ? 'SUPABASE_PUBLISHABLE_KEY must start with sb_publishable_.'
      : 'Set SUPABASE_PUBLISHABLE_KEY to enable the identity gateway.');
  }

  const router = express.Router();
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  router.use(express.json({ limit: '16kb' }));
  router.use((_error, _req, res, _next) => res.status(400).json({ message: 'Invalid request body.' }));

  async function send(req, res, path, body, authenticated = true) {
    if (!projectUrl || !hasPublishableKey) {
      return res.status(503).json({ message: 'Account services are not configured.' });
    }
    const headers = { apikey: upstreamKey, 'Content-Type': 'application/json' };
    if (authenticated) {
      const authorization = req.get('Authorization');
      if (!/^Bearer \S+$/i.test(authorization || '')) {
        return res.status(401).json({ message: 'Sign in again to continue.' });
      }
      headers.Authorization = authorization;
    }
    try {
      const response = await request(new URL(path, projectUrl), {
        method: req.method, headers, body: JSON.stringify(body),
        redirect: 'error', signal: AbortSignal.timeout(12000),
      });
      // Never relay upstream cookies, redirects, debug headers or raw service errors.
      if (response.status === 204) return res.status(204).end();
      const text = await response.text();
      if (text.includes(upstreamKey)) throw new Error('Unexpected identity response');
      const payload = text ? JSON.parse(text) : null;
      if (path === resetPath) {
        // Never expose a matching account, its status or the provider payload.
        if (response.ok || ['user_not_found', 'user_banned', 'email_not_confirmed']
          .includes(payload?.error_code)) return res.status(200).json({});
        if (response.status === 429) {
          return res.status(429).json({ message: 'Too many requests. Please wait before trying again.' });
        }
        return res.status(503).json({ message: 'Unable to request a reset link. Please try again.' });
      }
      if (!response.ok) {
        const code = payload?.code === '42501' ? '42501' : undefined;
        let message = 'Unable to verify your account. Please try again.';
        if (response.status === 429) message = 'Too many attempts. Please wait before trying again.';
        else if (response.status < 500 && !authenticated) message = 'Check your email and password and try again.';
        else if (response.status < 500 && req.method === 'PUT') message = 'Choose a different password and try again.';
        return res.status(response.status).json({ message, code });
      }
      return res.status(response.status).json(payload);
    } catch {
      return res.status(503).json({ message: 'Account services are unavailable. Please try again.' });
    }
  }

  router.post('/auth/v1/recover', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Enter a valid work email.' });
    }
    if (!resetPath) return res.status(503).json({ message: 'Password recovery is unavailable.' });
    return send(req, res, resetPath, { email }, false);
  });
  router.post('/auth/v1/token', (req, res) => {
    const grant = req.query.grant_type;
    const fields = grant === 'password' ? ['email', 'password'] :
      grant === 'refresh_token' ? ['refresh_token'] : [];
    if (!fields.length || !fields.every(field => typeof req.body?.[field] === 'string' && req.body[field])) {
      return res.status(400).json({ message: 'Invalid sign-in request.' });
    }
    const body = Object.fromEntries(fields.map(field => [field, req.body[field]]));
    return send(req, res, `/auth/v1/token?grant_type=${grant}`, body, false);
  });
  router.get('/auth/v1/user', (req, res) => send(req, res, '/auth/v1/user'));
  router.put('/auth/v1/user', (req, res) => {
    const password = req.body?.password;
    if (!password || typeof password !== 'string') return res.status(400).json({ message: 'Enter a new password.' });
    return send(req, res, '/auth/v1/user', { password });
  });
  router.post('/auth/v1/logout', (req, res) => send(req, res, '/auth/v1/logout?scope=global'));
  for (const operation of ['get_access_context', 'accept_staff_invitation']) {
    const path = `/rest/v1/rpc/${operation}`;
    // Both use auth.uid(). Do not forward a caller-supplied subject or other arguments.
    router.post(path, (req, res) => send(req, res, path, {}));
  }
  const countdownPath = '/rest/v1/rpc/set_undo_countdown';
  router.post(countdownPath, (req, res) => {
    const { seconds, expected_revision } = req.body ?? {};
    if (!UNDO_SECONDS.includes(seconds) || !isUndoRevision(expected_revision)) {
      return res.status(400).json({ message: 'Invalid countdown or revision.' });
    }
    return send(req, res, countdownPath, { seconds, expected_revision });
  });
  router.use((_req, res) => res.status(404).json({ message: 'Unknown identity operation.' }));
  return router;
}
