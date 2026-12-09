import { activeDemoRole } from '../data/demoMode.js';
import { DEMO_ROLES } from '../data/demoAccess.js';
import { DEMO_PERSONAS } from '../data/demoPersonas.js';
import { demoDirectory, readDemoSession } from '../data/demoSession.js';

export function demoUnavailable() {
  throw new Error('This operation is unavailable in demo mode. No live service was contacted.');
}

export function demoStaffRpc(name, args = {}) {
  const key = activeDemoRole();
  const { employees } = readDemoSession();
  const ownId = DEMO_PERSONAS[key]?.employeeId;
  if (name === 'staff_directory') return demoDirectory(key, args.team_only);
  if (name === 'my_staff_record') {
    const own = employees.find(row => row.id === ownId);
    return { ...own, manager_name: demoDirectory(key).find(row => row.id === ownId)?.manager_name };
  }
  if (!DEMO_ROLES[key]?.capabilities.includes('admin.workspace')) return demoUnavailable();
  if (name === 'staff_administration') return {
    employees: employees.map(({ id, first_name, last_name, work_email, account_status, invitation_state }) =>
      ({ id, first_name, last_name, work_email, account_status, invitation_state })),
    departments: [],
  };
  if (name === 'get_staff_audit') return [];
  return demoUnavailable();
}

export function demoRoleAdministration() {
  const key = activeDemoRole();
  if (!DEMO_ROLES[key]?.capabilities.includes('role.assign')) return demoUnavailable();
  return {
    roles: Object.entries(DEMO_ROLES).filter(([role]) => role !== 'multi').map(([id, role]) => ({ id, name: role.label, permissions: role.capabilities })),
    accounts: Object.entries(DEMO_PERSONAS).map(([role, person]) => ({
      id: `demo-user-${role}`, email: readDemoSession().profiles[person.employeeId].email, is_active: true,
      role_ids: role === 'multi' ? ['manager', 'hr'] : [role],
    })),
  };
}
