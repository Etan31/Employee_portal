import { AuthClient } from '@supabase/supabase-js';

// Keep the SDK's session refresh, invitation callbacks and cross-tab sign-out.
// Only the same-origin identity service communicates with the Supabase project.
export const supabase = {
  auth: new AuthClient({
    url: new URL('/api/identity/auth/v1', window.location.origin).href,
    storageKey: import.meta.env.AUTH_STORAGE_KEY,
    fetch: (url, options) => fetch(url, { ...options, credentials: 'omit', cache: 'no-store' }),
  }),
};
