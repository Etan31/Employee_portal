import { DEMO_PERSONAS } from './demoPersonas.js';
import { readDemoSession } from './demoSession.js';

// Frontend-only mock capability sets for the development preview.
// Codes are copied from docs/permission-matrix-and-glossary.md section 3.
// UI visibility uses these codes; they are never treated as enforcement.

const BASE_EMPLOYEE = [
  'dashboard.read',
  'profile.self',
  'preferences.self',
  'notification.read',
  'time.self',
  'directory.read',
  'calendar.read',
  'policy.read',
  'ticket.self',
  'org.read',
  'task.self',
  'knowledge.read',
];

const MANAGER_EXTRA = [
  'manager.workspace',
  'team.read',
  'leave.approve',
  'attendance.review',
  'task.assign_team',
  'team.report.read',
];

const HR_EXTRA = [
  'hr.workspace',
  'attendance.read_hr',
  'employee.read_private',
  'employee.update_employment',
  'leave.policy.manage',
  'leave.adjust',
  'holiday.manage',
  'policy.publish',
  'hr.request.read',
  'hr.report.read',
  'queue.report.read',
];

const SUPPORT_EXTRA = [
  'support.workspace',
  'ticket.triage',
  'ticket.assigned',
  'ticket.escalate',
  'knowledge.manage',
  'queue.report.read',
];

const ADMIN_EXTRA = [
  'admin.workspace',
  'account.read',
  'account.invite',
  'account.deactivate',
  'role.assign',
  'org.configure',
  'feature_flag.manage',
  'system.configure',
  'integration.manage',
  'audit.read_security',
  'system.health',
  'leave.approve_fallback',
];

export const DEMO_ROLES = {
  employee: { label: 'Employee', capabilities: [...BASE_EMPLOYEE] },
  manager: { label: 'Manager', capabilities: [...BASE_EMPLOYEE, ...MANAGER_EXTRA] },
  hr: { label: 'HR Administrator', capabilities: [...BASE_EMPLOYEE, ...HR_EXTRA] },
  support: { label: 'Support Agent', capabilities: [...BASE_EMPLOYEE, ...SUPPORT_EXTRA] },
  admin: { label: 'System Administrator', capabilities: [...BASE_EMPLOYEE, ...ADMIN_EXTRA] },
  multi: {
    label: 'Multi-role',
    capabilities: [...BASE_EMPLOYEE, ...MANAGER_EXTRA, ...HR_EXTRA],
  },
};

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
