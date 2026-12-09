import { DEMO_PERSONAS } from './demoPersonas.js';

export const DEMO_STATUSES = {
  leave_requests: ['pending', 'approved', 'rejected', 'cancelled'],
  attendance_corrections: ['pending', 'approved', 'rejected', 'cancelled'],
  tasks: ['open', 'in_progress', 'blocked', 'done'],
  tickets: ['open', 'in_progress', 'waiting', 'escalated', 'resolved'],
  policies: ['draft', 'published', 'archived'],
};
export const DEMO_PRIORITIES = { tasks: ['critical', 'high', 'medium', 'low'], tickets: ['urgent', 'high', 'normal'] };
export const DEMO_COLLECTIONS = ['departments', 'employee_private', 'queues', 'leave_types', 'attendance_events', 'attendance_corrections', 'leave_requests', 'leave_entries', 'holidays', 'tickets', 'ticket_messages', 'tasks', 'policies', 'policy_acknowledgments', 'notifications', 'change_history'];

export class DemoContractError extends Error {
  constructor(code, message, fieldErrors = {}) {
    super(message);
    this.name = 'DemoContractError';
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}
export function requireDemo(condition, code, message, fieldErrors) {
  if (!condition) throw new DemoContractError(code, message, fieldErrors);
}
export function demoText(value, field, max = 2000) {
  requireDemo(typeof value === 'string' && value.trim().length > 0 && value.length <= max,
    'validation', `Enter ${field} (1–${max} characters).`, { [field]: `Enter 1–${max} characters.` });
  return value.trim();
}
export function demoDate(value, field = 'date') {
  requireDemo(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value,
  'validation', `Enter a valid ${field}.`, { [field]: 'Enter a valid date.' });
  return value;
}
export function demoTimestamp(value) {
  requireDemo(typeof value === 'string' && /T.*(?:Z|[+-]\d\d:\d\d)$/.test(value) && Number.isFinite(Date.parse(value)), 'validation', 'Enter a timestamp with timezone.');
  return new Date(value).toISOString();
}
export function demoHours(value, signed = false) {
  requireDemo(typeof value === 'number' && Number.isFinite(value) && (signed ? value !== 0 : value > 0) && Number.isInteger(value * 4),
    'validation', 'Enter finite hours in quarter-hour increments.', { hours: 'Enter a nonzero number in quarter-hour increments.' });
  return value;
}

// Validate every persisted graph before accepting it; this is a frontend simulation contract.
export function validateDemoEntities(state) {
  const valid = (condition, message) => requireDemo(condition, 'invalid_session', `${message} Reset demo to restore fictional records.`);
  valid(state.contracts_version === 1 && Number.isSafeInteger(state.sequence) && state.sequence >= 100, 'Unsupported demo contracts.');
  const ids = new Set();
  for (const name of ['employees', ...DEMO_COLLECTIONS]) {
    valid(Array.isArray(state[name]), `Missing ${name}.`);
    for (const row of state[name]) {
      valid(row && typeof row.id === 'string' && row.id.startsWith('demo-') && !ids.has(row.id), `Invalid or duplicate ${name} ID.`);
      ids.add(row.id);
      if (DEMO_STATUSES[name]) valid(DEMO_STATUSES[name].includes(row.status), `Invalid ${name} status.`);
      if (DEMO_PRIORITIES[name]) valid(DEMO_PRIORITIES[name].includes(row.priority), `Invalid ${name} priority.`);
    }
  }
  const exists = (name, id) => state[name].some(row => row.id === id);
  const employee = id => exists('employees', id);
  valid(state.employees.length === Object.keys(DEMO_PERSONAS).length && Object.entries(DEMO_PERSONAS).every(([key, person]) =>
    state.employees.some(row => row.id === person.employeeId && row.user_id === `demo-user-${key}`)), 'Demo identities changed.');
  for (const row of state.employees) {
    valid(exists('departments', row.department_id) && row.department === state.departments.find(dept => dept.id === row.department_id).name, 'Invalid department.');
    valid(!row.manager_id || employee(row.manager_id), 'Unknown manager.');
    valid(employee(row.fallback_approver_id), 'Invalid fallback approver.');
    const visited = new Set([row.id]);
    let manager = row.manager_id;
    while (manager) {
      valid(!visited.has(manager), 'Reporting cycle.');
      visited.add(manager);
      manager = state.employees.find(person => person.id === manager)?.manager_id;
    }
  }
  for (const [key, person] of Object.entries(DEMO_PERSONAS)) {
    valid(state.profiles?.[person.employeeId]?.id === `demo-user-${key}` && state.profiles[person.employeeId].employee_id === person.employeeId, 'Invalid profile identity.');
  }
  for (const name of ['employee_private', 'attendance_events', 'attendance_corrections', 'leave_requests', 'leave_entries', 'policy_acknowledgments', 'notifications']) {
    for (const row of state[name]) valid(employee(row.employee_id), `Unknown ${name} employee.`);
  }
  valid(new Set(state.employee_private.map(row => row.employee_id)).size === state.employees.length, 'Private detail records must be unique.');
  for (const row of state.queues) valid(row.member_ids.every(employee) && Array.isArray(row.category_ids), 'Invalid queue membership.');
  for (const row of state.leave_requests) {
    valid(exists('leave_types', row.leave_type_id) && employee(row.approver_id) && row.approver_id !== row.employee_id && ['manager', 'fallback'].includes(row.approval_route), 'Invalid leave routing.');
    demoDate(row.start_date); demoDate(row.end_date); demoHours(row.hours);
    valid(row.start_date <= row.end_date, 'Invalid leave dates.');
  }
  for (const row of state.leave_entries) {
    valid(exists('leave_types', row.leave_type_id) && ['opening', 'adjustment', 'usage', 'reversal'].includes(row.kind), 'Invalid leave entry.');
    demoHours(row.hours, true);
    valid(row.kind !== 'usage' || row.hours < 0, 'Leave usage must be negative.');
    valid(!['opening', 'reversal'].includes(row.kind) || row.hours > 0, 'Opening balances and reversals must be positive.');
    if (row.leave_request_id) {
      const request = state.leave_requests.find(request => request.id === row.leave_request_id);
      valid(request && request.employee_id === row.employee_id && request.leave_type_id === row.leave_type_id, 'Invalid leave ledger relationship.');
    }
  }
  for (const row of state.attendance_events) {
    valid(['clock_in', 'clock_out'].includes(row.kind) && row.timezone === 'Asia/Manila', 'Invalid attendance event.');
    demoTimestamp(row.occurred_at);
    if (row.supersedes_id) valid(state.attendance_events.some((event, index) => event.id === row.supersedes_id && event.employee_id === row.employee_id && event.kind === row.kind && index < state.attendance_events.indexOf(row)), 'Invalid attendance replacement.');
  }
  valid(new Set(state.attendance_events.filter(row => row.supersedes_id).map(row => row.supersedes_id)).size === state.attendance_events.filter(row => row.supersedes_id).length, 'Attendance event replaced twice.');
  const replaced = new Set(state.attendance_events.map(row => row.supersedes_id).filter(Boolean));
  for (const person of state.employees) {
    const events = state.attendance_events.filter(row => row.employee_id === person.id && !replaced.has(row.id)).sort((a, b) => a.occurred_at.localeCompare(b.occurred_at));
    valid(events.every((row, index) => row.kind === (index % 2 ? 'clock_out' : 'clock_in') && (!index || Date.parse(row.occurred_at) > Date.parse(events[index - 1].occurred_at))), 'Invalid attendance timeline.');
  }
  for (const row of state.attendance_corrections) {
    valid(employee(row.approver_id) && row.approver_id !== row.employee_id && ['clock_in', 'clock_out'].includes(row.kind), 'Invalid correction routing.');
    demoTimestamp(row.occurred_at);
    if (row.event_id) valid(state.attendance_events.some(event => event.id === row.event_id && event.employee_id === row.employee_id && event.kind === row.kind), 'Invalid correction event.');
    if (row.status === 'approved') valid(state.attendance_events.some(event => event.id === row.applied_event_id && event.employee_id === row.employee_id && event.kind === row.kind), 'Invalid applied correction.');
  }
  for (const row of state.tasks) {
    valid(employee(row.creator_id) && employee(row.reporter_id) && employee(row.assignee_id), 'Invalid task relationships.');
    demoDate(row.due_date);
  }
  for (const row of state.tickets) valid(employee(row.requester_id) && state.queues.some(queue => queue.id === row.queue_id && queue.category_ids.includes(row.category_id) && (!row.assignee_id || queue.member_ids.includes(row.assignee_id))), 'Invalid ticket routing.');
  for (const row of state.ticket_messages) valid(exists('tickets', row.ticket_id) && employee(row.author_id) && ['public', 'internal'].includes(row.visibility), 'Invalid ticket message.');
  for (const row of state.policies) {
    valid(Number.isInteger(row.version) && row.version > 0 && typeof row.acknowledgement_required === 'boolean' && row.audience_department_ids.every(id => exists('departments', id)), 'Invalid policy version or audience.');
    demoDate(row.effective_date);
  }
  for (const row of state.policy_acknowledgments) valid(state.policies.some(policy => policy.id === row.policy_id && row.version <= policy.version && row.version > 0), 'Invalid policy acknowledgment.');
  valid(new Set(state.policy_acknowledgments.map(row => `${row.policy_id}:${row.version}:${row.employee_id}`)).size === state.policy_acknowledgments.length, 'Duplicate acknowledgment.');
  for (const row of state.holidays) { demoDate(row.date); valid(typeof row.paid === 'boolean', 'Invalid holiday.'); }
  for (const row of state.notifications) valid(typeof row.is_read === 'boolean' && (!row.entity_type || DEMO_COLLECTIONS.includes(row.entity_type) && exists(row.entity_type, row.entity_id)), 'Invalid notification target.');
  for (const row of state.change_history) valid(employee(row.actor_id) && (row.entity_type === 'employees' || DEMO_COLLECTIONS.includes(row.entity_type)) && exists(row.entity_type, row.entity_id), 'Invalid history relationship.');
  for (const scope of Object.values(state.scopes || {})) valid(scope.department_ids.every(id => exists('departments', id)), 'Invalid HR scope.');
  return state;
}
