import { supabase } from '../lib/supabaseClient.js';
import { api } from './api.js';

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

async function identityRequest(operation) {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!session) throw new Error('Sign in again to continue.');
  const { status, data } = await api.post(`/api/identity/rest/v1/rpc/${operation}`, null, {
    headers: { Authorization: `Bearer ${session.access_token}`, 'Cache-Control': 'no-store' },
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
