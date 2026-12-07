import { DEMO_PERSONAS, seedDemoSession } from './demoPersonas.js';

export const DEMO_SESSION_KEY = 'nx:demoSession:v1';
export const DEMO_ROLE_KEY = 'nx:demoRole';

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
  return value;
}

export function readDemoSession() {
  try {
    const raw = storage().getItem(DEMO_SESSION_KEY);
    if (raw) return validate(JSON.parse(raw));
    const seed = seedDemoSession();
    storage().setItem(DEMO_SESSION_KEY, JSON.stringify(seed));
    return seed;
  } catch {
    throw new Error('Demo session could not be read. Enable tab storage or reset demo to restore fictional records.');
  }
}

export function updateDemoSession(change) {
  const next = validate(change(readDemoSession()));
  try { storage().setItem(DEMO_SESSION_KEY, JSON.stringify(next)); }
  catch { throw new Error('Demo change could not be saved in this tab. Your input is still available; enable tab storage and retry.'); }
  return next;
}

export function resetDemoSession() {
  try { storage().setItem(DEMO_SESSION_KEY, JSON.stringify(seedDemoSession())); }
  catch { throw new Error('Demo could not be reset. Enable tab storage and retry.'); }
}

export function demoDirectory(key, teamOnly = false) {
  const { employees } = readDemoSession();
  const ownId = DEMO_PERSONAS[key]?.employeeId;
  if (!ownId) throw new Error('Choose a valid demo persona.');
  return employees.filter(row => !teamOnly || row.manager_id === ownId).map(row => ({
    id: row.id, key: row.id, first_name: row.first_name, last_name: row.last_name,
    name: `${row.first_name} ${row.last_name}`, job_title: row.job_title, position: row.job_title,
    department: row.department, unit: row.department, work_email: row.work_email, email: row.work_email,
    manager_id: row.manager_id,
    manager_name: employees.filter(manager => manager.id === row.manager_id).map(manager => `${manager.first_name} ${manager.last_name}`).join(''),
    hasReports: employees.some(other => other.manager_id === row.id),
  }));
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
