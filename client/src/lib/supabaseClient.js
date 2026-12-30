import { AuthClient } from '@supabase/supabase-js';
import { api } from '../api/api.js';
import { captureRecoveryLink } from '../api/recovery.api.js';

captureRecoveryLink();
window.addEventListener('hashchange', captureRecoveryLink);

// Keep the SDK's session refresh, invitation callbacks and cross-tab sign-out.
// The identity gateway communicates with the Supabase project.
export const supabase = {
  auth: new AuthClient({
    url: new URL(api.getUri({ url: '/api/identity/auth/v1' }), window.location.origin).href,
    storageKey: import.meta.env.AUTH_STORAGE_KEY,
    fetch: (url, options) => fetch(url, { ...options, credentials: 'omit', cache: 'no-store' }),
  }),
};
