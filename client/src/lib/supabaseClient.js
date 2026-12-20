import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

let client;

// Keep a single client for the authenticated session.
export const supabase = new Proxy({}, {
  get(_target, property) {
    client ??= createClient(supabaseUrl, supabaseAnonKey);
    const value = client[property];
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
