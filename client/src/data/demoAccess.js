import { DEMO_ROLES } from './demoCapabilities.js';
import { DEMO_PERSONAS } from './demoPersonas.js';
import { readDemoSession } from './demoSession.js';

// Frontend-only mock capability sets for the development preview.
// Codes are copied from docs/permission-matrix-and-glossary.md section 3.
// UI visibility uses these codes; they are never treated as enforcement.

export { DEMO_ROLES } from './demoCapabilities.js';

export const DEMO_ROLE_KEYS = Object.keys(DEMO_ROLES);

export function isDemoRole(key) {
  return Object.prototype.hasOwnProperty.call(DEMO_ROLES, key);
}

export function createDemoAccess(key) {
  const entry = isDemoRole(key) ? DEMO_ROLES[key] : null;
  if (!entry) return null;
  const employeeId = DEMO_PERSONAS[key].employeeId;
  const profile = readDemoSession().profiles[employeeId];
  const roleCode =
    key === 'employee'
      ? 'employee'
      : key === 'manager'
        ? 'manager'
        : key === 'hr'
          ? 'hr_administrator'
          : key === 'support'
            ? 'support_agent'
            : key === 'admin'
              ? 'admin'
              : 'multi_role';
  return {
    user: {
      id: `demo-user-${key}`,
      employee_id: employeeId,
      email: profile.email,
      aud: 'authenticated',
    },
    profile: { ...profile },
    roles: key === 'multi' ? [{ code: 'manager', name: 'Manager' }, { code: 'hr_administrator', name: 'HR Administrator' }]
      : [{ code: roleCode, name: entry.label }],
    permissions: [...entry.capabilities],
  };
}
