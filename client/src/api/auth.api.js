import { supabase } from '../lib/supabaseClient.js';
import { api } from './api.js';
import { isUndoRevision, UNDO_SECONDS } from '../../../shared/undoCountdown.js';

export async function loginUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function requestPasswordReset(email) {
  // The identity gateway supplies the trusted redirect destination.
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

async function sessionHeaders(accountId) {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!session || (accountId && session.user.id !== accountId)) throw new Error('Sign in again to continue.');
  return { Authorization: `Bearer ${session.access_token}`, 'Cache-Control': 'no-store' };
}

async function identityRequest(operation, body = null, accountId) {
  const { status, data } = await api.post(`/api/identity/rest/v1/rpc/${operation}`, body, {
    headers: await sessionHeaders(accountId),
    signal: AbortSignal.timeout(15000),
    responseType: 'json',
    transitional: { silentJSONParsing: false },
    validateStatus: () => true,
  });
  if (status === 204) return null;
  if (status < 200 || status >= 300) {
    throw Object.assign(new Error(data?.message || 'Unable to verify your account.'), { code: data?.code });
  }
  return data;
}

export const getAccessContext = () => identityRequest('get_access_context');
export const acceptStaffInvitation = () => identityRequest('accept_staff_invitation');

export async function setUndoCountdown(accountId, seconds, revision) {
  const data = await identityRequest('set_undo_countdown', { seconds, expected_revision: revision }, accountId);
  if (typeof data?.saved !== 'boolean' || !UNDO_SECONDS.includes(data.seconds) || !isUndoRevision(data.revision) ||
      (data.saved && (data.seconds !== seconds || data.revision !== revision + 1))) {
    throw new Error('Invalid countdown response.');
  }
  return data;
}

const invitationsPath = '/api/protected/invitations';

export async function getAccountDirectory(signal) {
  const { data } = await api.get(`${invitationsPath}/directory`, {
    headers: await sessionHeaders(), signal, timeout: 15000,
  });
  if (data?.configured === false) return null;
  if (data?.configured !== true || !Array.isArray(data.accounts)) throw new Error('Invalid account directory.');
  return data.accounts;
}

export async function getInvitationRequests(signal) {
  const { data } = await api.get(invitationsPath, {
    headers: await sessionHeaders(), signal, timeout: 15000,
  });
  if (data?.configured === false) return null;
  if (data?.configured !== true || !Array.isArray(data.recipients)) throw new Error('Invalid invitation list.');
  return data.recipients;
}

export async function sendStaffInvitation(staffId, role) {
  const { data } = await api.post(`${invitationsPath}/${encodeURIComponent(staffId)}/send`, { role }, {
    headers: await sessionHeaders(), timeout: 30000,
  });
  if (data?.sent === true && data.reconciled === false) return 'sent';
  if (data?.sent === false && data.reconciled === true) return 'reconciled';
  throw new Error('Invitation status unknown.');
}
