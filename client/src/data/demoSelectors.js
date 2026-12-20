import { DEMO_PERSONAS } from './demoPersonas.js';
import { DEMO_ROLES } from './demoCapabilities.js';
import { requireDemo } from './demoContracts.js';

export function demoActor(state, key) {
  const id = DEMO_PERSONAS[key]?.employeeId;
  const employee = state.employees.find(row => row.id === id);
  requireDemo(employee && employee.account_status === 'active' && employee.employment_status === 'active', 'denied', 'Choose an active fictional demo persona.');
  const capabilities = DEMO_ROLES[key]?.capabilities || [];
  return { id, employee, can: code => capabilities.includes(code), department_ids: state.scopes[key]?.department_ids || [] };
}

export function inDemoScope(state, actor, employeeId, scope) {
  const person = state.employees.find(row => row.id === employeeId);
  if (!person) return false;
  if (scope === 'self') return employeeId === actor.id;
  if (scope === 'team') return actor.can('manager.workspace') && person.manager_id === actor.id && person.id !== actor.id;
  if (scope === 'hr') return actor.can('hr.workspace') && actor.department_ids.includes(person.department_id);
  return false;
}

export function demoApprover(state, employeeId) {
  const person = state.employees.find(row => row.id === employeeId);
  requireDemo(person, 'not_found', 'Fictional employee was not found.');
  const eligible = (id, capability) => Object.keys(DEMO_PERSONAS).some(key => DEMO_PERSONAS[key].employeeId === id &&
    id !== employeeId && state.employees.some(row => row.id === id && row.account_status === 'active' && row.employment_status === 'active') && DEMO_ROLES[key].capabilities.includes(capability));
  if (eligible(person.manager_id, 'leave.approve')) return { approver_id: person.manager_id, approval_route: 'manager' };
  requireDemo(eligible(person.fallback_approver_id, 'leave.approve_fallback'), 'routing', 'No eligible demo manager or designated fallback approver is available.');
  return { approver_id: person.fallback_approver_id, approval_route: 'fallback' };
}

export function demoWorkFields(state, row) {
  const manager = state.employees.find(person => person.id === row.manager_id);
  return { id: row.id, key: row.id, first_name: row.first_name, last_name: row.last_name,
    name: `${row.first_name} ${row.last_name}`, job_title: row.job_title, position: row.job_title,
    department_id: row.department_id, department: row.department, unit: row.department,
    work_email: row.work_email, email: row.work_email, manager_id: row.manager_id,
    manager_name: manager ? `${manager.first_name} ${manager.last_name}` : '',
    hasReports: state.employees.some(person => person.manager_id === row.id) };
}

export function demoBalance(state, employeeId, leaveTypeId) {
  return state.leave_entries.filter(row => row.employee_id === employeeId && row.leave_type_id === leaveTypeId).reduce((sum, row) => sum + row.hours, 0);
}

export function effectiveDemoEvents(state) {
  const replaced = new Set(state.attendance_events.map(row => row.supersedes_id).filter(Boolean));
  return state.attendance_events.filter(row => !replaced.has(row.id)).sort((a, b) => a.occurred_at.localeCompare(b.occurred_at));
}

export function selectDemo(state, key, entity, options = {}) {
  const actor = demoActor(state, key);
  const scope = options.scope || 'self';
  requireDemo(['self', 'team', 'hr', 'directory', 'approvals', 'queue'].includes(scope), 'validation', 'Choose a supported demo scope.');
  const scoped = id => inDemoScope(state, actor, id, scope);
  const queueMember = ticket => state.queues.some(queue => queue.id === ticket.queue_id && queue.member_ids.includes(actor.id)) && actor.can('support.workspace');
  const policyVisible = policy => policy.status === 'published' && (!policy.audience_department_ids.length || policy.audience_department_ids.includes(actor.employee.department_id));
  let rows;
  switch (entity) {
    case 'employees':
      requireDemo(scope !== 'directory' || actor.can('directory.read') || actor.can('org.read'), 'denied', 'Directory access is unavailable.');
      rows = state.employees.filter(row => scope === 'directory' || scoped(row.id)).map(row => ({ ...demoWorkFields(state, row),
        ...(scope === 'self' ? { employee_no: row.employee_no, company: row.company, hire_date: row.hire_date, timezone: row.timezone } : {}),
        ...(scope === 'hr' && actor.can('employee.read_private') ? { employment_status: row.employment_status, hire_date: row.hire_date } : {}) })); break;
    case 'employee_private': rows = state.employee_private.filter(row => scoped(row.employee_id) && (scope === 'self' || scope === 'hr' && actor.can('employee.read_private'))); break;
    case 'departments': rows = scope === 'hr' ? state.departments.filter(row => actor.can('hr.workspace') && actor.department_ids.includes(row.id)) : state.departments; break;
    case 'leave_types': rows = state.leave_types; break;
    case 'holidays': rows = state.holidays; break;
    case 'queues': rows = state.queues.filter(queue => actor.can('support.workspace') && queue.member_ids.includes(actor.id)); break;
    case 'attendance_events': rows = effectiveDemoEvents(state).filter(row => scoped(row.employee_id) && (scope !== 'hr' || actor.can('attendance.read_hr'))); break;
    case 'attendance_corrections': rows = state.attendance_corrections.filter(row => scoped(row.employee_id) || scope === 'approvals' && actor.can('attendance.review') && row.approver_id === actor.id && inDemoScope(state, actor, row.employee_id, 'team')); break;
    case 'leave_requests': rows = state.leave_requests.filter(row => scoped(row.employee_id) || scope === 'approvals' && row.approver_id === actor.id && row.employee_id !== actor.id &&
      (row.approval_route === 'manager' ? actor.can('leave.approve') && inDemoScope(state, actor, row.employee_id, 'team') : actor.can('leave.approve_fallback'))); break;
    case 'leave_entries': rows = state.leave_entries.filter(row => scoped(row.employee_id)); break;
    case 'leave_balances': rows = state.employees.filter(row => scoped(row.id)).flatMap(person => state.leave_types.map(type => ({ id: `${person.id}:${type.id}`, employee_id: person.id, leave_type_id: type.id, hours: demoBalance(state, person.id, type.id) }))); break;
    case 'tasks': rows = state.tasks.filter(row => scope === 'self' ? row.assignee_id === actor.id || row.creator_id === actor.id : scope === 'team' && scoped(row.assignee_id)); break;
    case 'tickets': rows = state.tickets.filter(row => scope === 'self' ? row.requester_id === actor.id : scope === 'queue' && actor.can('ticket.triage') && queueMember(row)); break;
    case 'ticket_messages': {
      const visibleTickets = selectDemo(state, key, 'tickets', { ...options, id: undefined });
      rows = state.ticket_messages.filter(row => visibleTickets.some(ticket => ticket.id === row.ticket_id && (row.visibility === 'public' || queueMember(ticket)))); break;
    }
    case 'policies': rows = state.policies.filter(row => scope === 'hr' ? actor.can('policy.publish') && actor.can('hr.workspace') && row.audience_department_ids.every(id => actor.department_ids.includes(id)) && (row.audience_department_ids.length || actor.department_ids.length === state.departments.length) : scope === 'self' && actor.can('policy.read') && policyVisible(row)); break;
    case 'policy_acknowledgments': rows = state.policy_acknowledgments.filter(row => row.employee_id === actor.id && scope === 'self' || scope === 'hr' && scoped(row.employee_id) && actor.can('policy.publish')); break;
    case 'notifications': rows = state.notifications.filter(row => scope === 'self' && row.employee_id === actor.id && actor.can('notification.read')); break;
    case 'change_history': rows = state.change_history.filter(row => {
      if (row.entity_type === 'employees') return scope !== 'directory' && scoped(row.entity_id);
      if (row.entity_type === 'change_history') return false;
      if (['departments', 'leave_types', 'holidays', 'policies'].includes(row.entity_type) && scope !== 'hr') return false;
      if (['departments', 'leave_types', 'holidays'].includes(row.entity_type) && !actor.can('hr.workspace')) return false;
      if (row.entity_type === 'departments' && !actor.department_ids.includes(row.entity_id)) return false;
      if (['leave_types', 'holidays'].includes(row.entity_type) && actor.department_ids.length !== state.departments.length) return false;
      return selectDemo(state, key, row.entity_type, { ...options, id: undefined }).some(entityRow => entityRow.id === row.entity_id);
    }); break;
    default: requireDemo(false, 'validation', 'Choose a supported demo entity.');
  }
  const owner = (type, row) => {
    if (type === 'employees') return row.id;
    if (type === 'change_history') {
      const subject = state[row.entity_type]?.find(record => record.id === row.entity_id);
      return subject ? owner(row.entity_type, subject) : null;
    }
    if (type === 'ticket_messages') return state.tickets.find(ticket => ticket.id === row.ticket_id)?.requester_id;
    if (type === 'tickets') return row.requester_id;
    if (type === 'tasks') return row.assignee_id;
    return row.employee_id;
  };
  return structuredClone(rows.filter(row => (!options.employee_id || owner(entity, row) === options.employee_id) && (!options.id || row.id === options.id)));
}
