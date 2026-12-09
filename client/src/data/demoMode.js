import { DEMO_PERSONAS } from './demoPersonas.js';
import { DEMO_ROLE_KEY } from './demoSession.js';

let selectedRole;
export const DEMO_ENABLED = import.meta.env.DEV && import.meta.env.MODE === 'development';

export function activeDemoRole() {
  if (!DEMO_ENABLED) return null;
  if (selectedRole !== undefined) return selectedRole;
  try {
    const key = sessionStorage.getItem(DEMO_ROLE_KEY);
    selectedRole = Object.hasOwn(DEMO_PERSONAS, key) ? key : null;
    return selectedRole;
  } catch { return null; }
}

export function selectDemoRole(key) {
  if (!DEMO_ENABLED) return;
  if (key && !Object.hasOwn(DEMO_PERSONAS, key)) throw new Error('Choose a valid demo persona.');
  if (key) sessionStorage.setItem(DEMO_ROLE_KEY, key);
  else sessionStorage.removeItem(DEMO_ROLE_KEY);
  selectedRole = key || null;
}

export function assertLiveMode() {
  if (activeDemoRole()) throw new Error('Live services are unavailable in isolated demo mode.');
}
