import express from 'express';
import { logger } from '../utils/logger.js';

// These are the only Supabase operations required by sign-in and invitation setup.
// Supply a publishable key server-side. Database authorization still runs as the user.
export function identityRouter({
  projectUrl = process.env.SUPABASE_URL,
  publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY,
  request = fetch,
} = {}) {
  const upstreamKey = publishableKey?.trim();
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
  router.use((_req, res) => res.status(404).json({ message: 'Unknown identity operation.' }));
  return router;
}
