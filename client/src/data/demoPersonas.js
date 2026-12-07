import { DEMO_DEPARTMENTS, seedDemoEntities } from './demoEntities.js';

// Fictional employees only; IDs are shared by access, directory and session records.
export const DEMO_PERSONAS = {
  employee: { employeeId: 'demo-emp-001', first: 'Maya', last: 'Solis', title: 'Operations Specialist', department: 'Operations', managerId: 'demo-emp-002' },
  manager: { employeeId: 'demo-emp-002', first: 'Leon', last: 'Vale', title: 'Operations Manager', department: 'Operations', managerId: 'demo-emp-006' },
  hr: { employeeId: 'demo-emp-003', first: 'Iris', last: 'Reed', title: 'People Administrator', department: 'People', managerId: 'demo-emp-006' },
  support: { employeeId: 'demo-emp-004', first: 'Noah', last: 'Finch', title: 'Support Specialist', department: 'Support', managerId: 'demo-emp-006' },
  admin: { employeeId: 'demo-emp-005', first: 'Ada', last: 'Moss', title: 'Systems Administrator', department: 'Technology', managerId: 'demo-emp-006' },
  multi: { employeeId: 'demo-emp-006', first: 'Rowan', last: 'Lake', title: 'People Operations Lead', department: 'People', managerId: null },
};

export function seedDemoSession() {
  const employees = Object.entries(DEMO_PERSONAS).map(([key, person]) => ({
    id: person.employeeId, user_id: `demo-user-${key}`, employee_no: `DEMO-${person.employeeId.slice(-3)}`,
    first_name: person.first, last_name: person.last, job_title: person.title, department: person.department,
    department_id: DEMO_DEPARTMENTS.find(row => row.name === person.department).id,
    manager_id: person.managerId, fallback_approver_id: DEMO_PERSONAS.admin.employeeId,
    work_email: `${key}@demo.nexus.invalid`, company: 'Nexus Fictional Company', hire_date: '2026-01-12',
    timezone: 'Asia/Manila', employment_status: 'active', account_status: 'active', invitation_state: null,
  }));
  return {
    version: 1,
    ...seedDemoEntities(employees),
    employees,
    profiles: Object.fromEntries(Object.entries(DEMO_PERSONAS).map(([key, person]) => [person.employeeId, {
      id: `demo-user-${key}`, employee_id: person.employeeId, first_name: person.first, last_name: person.last,
      email: `${key}@demo.nexus.invalid`, avatar_url: null,
    }])),
    appData: {},
    preferences: {},
  };
}
