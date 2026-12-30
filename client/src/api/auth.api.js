import { supabase } from '../lib/supabaseClient.js';

export async function loginUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

async function identityRequest(operation) {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!session) throw new Error('Sign in again to continue.');
  const response = await fetch(`/api/identity/rest/v1/rpc/${operation}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${session.access_token}` },
    credentials: 'omit',
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 204) return null;
  const payload = await response.json();
  if (!response.ok) {
    throw Object.assign(new Error(payload.message || 'Unable to verify your account.'), { code: payload.code });
  }
  return payload;
}

export const getAccessContext = () => identityRequest('get_access_context');
export const acceptStaffInvitation = () => identityRequest('accept_staff_invitation');
