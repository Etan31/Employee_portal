import { createClient } from '@supabase/supabase-js'
import { assertLiveMode } from '../data/demoMode.js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

let client;

// Lazy creation prevents auth restoration/refresh from starting on demo reloads.
export const supabase = new Proxy({}, {
  get(_target, property) {
    assertLiveMode();
    client ??= createClient(supabaseUrl, supabaseAnonKey, {
      global: { fetch: (...args) => { assertLiveMode(); return globalThis.fetch(...args); } },
    });
    const value = client[property];
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

export function pauseLiveAuth() {
  client?.auth.stopAutoRefresh();
}

export function resumeLiveAuth() {
  assertLiveMode();
  client?.auth.startAutoRefresh();
}
