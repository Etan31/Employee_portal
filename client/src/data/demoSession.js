import { DEMO_PERSONAS, seedDemoSession } from './demoPersonas.js';
import { validateDemoEntities } from './demoContracts.js';
import { demoWorkFields } from './demoSelectors.js';
import { upgradeDemoSession } from './demoMigration.js';

export const DEMO_SESSION_KEY = 'nx:demoSession:v1';
export const DEMO_ROLE_KEY = 'nx:demoRole';
const listeners = new Set();
let revision = 0;
export const demoSessionRevision = () => revision;
export const demoSessionSnapshot = () => JSON.stringify(readDemoSession());
export function subscribeDemoSession(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function publish() {
  revision++;
  listeners.forEach(listener => listener());
}

function storage() {
  return globalThis.sessionStorage;
}

function validate(value) {
  const seed = seedDemoSession();
  if (value?.version !== 1 || !Array.isArray(value.employees) || !value.profiles || !value.appData ||
      value.employees.length !== seed.employees.length ||
      seed.employees.some(person => !value.employees.some(row => row.id === person.id && row.user_id === person.user_id)) ||
      value.employees.some(row => row.manager_id && !value.employees.some(manager => manager.id === row.manager_id)) ||
      Object.values(DEMO_PERSONAS).some(person => !value.profiles[person.employeeId])) {
    throw new Error('Demo session is invalid. Reset demo to restore fictional records.');
  }
  return validateDemoEntities(value);
}

export function readDemoSession() {
  try {
    const raw = storage().getItem(DEMO_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const next = validate(upgradeDemoSession(parsed));
      if (parsed.contracts_version === undefined) storage().setItem(DEMO_SESSION_KEY, JSON.stringify(next));
      return next;
    }
    const seed = seedDemoSession();
    storage().setItem(DEMO_SESSION_KEY, JSON.stringify(seed));
    return seed;
  } catch (error) {
    throw new Error(`Demo session could not be read. ${error.message} Enable tab storage or reset demo to restore fictional records.`, { cause: error });
  }
}

export function updateDemoSession(change) {
  const next = validate(change(readDemoSession()));
  try { storage().setItem(DEMO_SESSION_KEY, JSON.stringify(next)); }
  catch { throw new Error('Demo change could not be saved in this tab. Your input is still available; enable tab storage and retry.'); }
  publish();
  return next;
}

export function resetDemoSession() {
  try { storage().setItem(DEMO_SESSION_KEY, JSON.stringify(seedDemoSession())); }
  catch { throw new Error('Demo could not be reset. Enable tab storage and retry.'); }
  publish();
}

export function demoDirectory(key, teamOnly = false) {
  const state = readDemoSession();
  const { employees } = state;
  const ownId = DEMO_PERSONAS[key]?.employeeId;
  if (!ownId) throw new Error('Choose a valid demo persona.');
  return employees.filter(row => !teamOnly || row.manager_id === ownId).map(row => demoWorkFields(state, row));
}

export function updateDemoProfile(key, userId, updates) {
  const employeeId = DEMO_PERSONAS[key]?.employeeId;
  const fields = Object.keys(updates || {});
  if (!employeeId || userId !== `demo-user-${key}` || fields.some(field => !['first_name', 'last_name', 'avatar_url'].includes(field))) {
    throw new Error('Only your own demo display profile can be edited here.');
  }
  if (fields.some(field => field !== 'avatar_url' && (typeof updates[field] !== 'string' || !updates[field].trim() || updates[field].length > 100))) {
    throw new Error('Enter a first and last name of 1–100 characters.');
  }
  const next = updateDemoSession(previous => ({ ...previous, profiles: {
    ...previous.profiles, [employeeId]: { ...previous.profiles[employeeId], ...updates },
  } }));
  return next.profiles[employeeId];
}
