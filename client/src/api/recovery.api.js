import { api } from './api.js';

// Consume the implicit Supabase recovery callback before the regular SDK sees
// it. Only the short-lived bearer is needed. Never persist or refresh it.
let recovery;

export function captureRecoveryLink() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const isRecovery = params.get('type') === 'recovery';
  const expired = !params.has('type') && params.get('error_code') === 'otp_expired';
  recovery = undefined;
  if (!isRecovery && !expired) return;

  window.history.replaceState(null, '', window.location.pathname + '#/reset-password');
  if (params.get('access_token') && !params.has('error') && !params.has('error_code') &&
      (!params.has('expires_at') || Number(params.get('expires_at')) > Date.now() / 1000)) {
    recovery = { verify: createRecovery(params.get('access_token')) };
  }
}

// Use the recovery token exclusively. A signed-in tab or an invitation must
// never provide the credentials for this form, even if the email link fails.
function createRecovery(token) {
  async function request(method, operation, data) {
    const result = await api.request({
      method, url: '/api/identity/auth/v1/' + operation, data,
      headers: { Authorization: 'Bearer ' + token },
      withCredentials: false,
      signal: AbortSignal.timeout(15000),
    });
    return result.data;
  }

  return async () => {
    const user = await request('GET', 'user');
    if (!user?.id) throw new Error('Invalid account response');
    return {
      id: user.id,
      async updatePassword(password) {
        const updated = await request('PUT', 'user', { password });
        if (updated?.id !== user.id) throw new Error('Invalid account response');
      },
      async signOut() {
        if (!token) return;
        try {
          await request('POST', 'logout');
        } catch (error) {
          if (![401, 403, 404].includes(error.response?.status)) throw error;
        }
        token = undefined;
      },
    };
  };
}

export async function verifyRecoveryLink() {
  if (!recovery) throw Object.assign(new Error('Missing recovery link'), { status: 401 });
  const link = recovery;
  // The same callback can be mounted twice while verification is in flight.
  link.pending ??= link.verify();
  try {
    const session = await link.pending;
    if (recovery === link) recovery = undefined;
    return session;
  } finally {
    link.pending = undefined;
  }
}
