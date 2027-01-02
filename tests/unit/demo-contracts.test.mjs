import assert from 'node:assert/strict';
import { beforeEach, test, expect } from '@jest/globals';
import { seedDemoSession } from '../fixtures/demo/demoPersonas.js';
import { validateDemoEntities } from '../fixtures/demo/demoContracts.js';
import { applyDemoOperation, demoWorkingHours } from '../fixtures/demo/demoOperations.js';
import { demoBalance, effectiveDemoEvents, selectDemo } from '../fixtures/demo/demoSelectors.js';
import { dispatchDemoOperation, executeDemoOperation } from '../fixtures/demo/demoStore.js';
import { DEMO_SESSION_KEY, readDemoSession, resetDemoSession, subscribeDemoSession } from '../fixtures/demo/demoSession.js';
import { legacyDemoAppData, legacyDemoTaskCommand } from '../fixtures/demo/demoPageAdapters.js';

const employee = 'demo-emp-001', manager = 'demo-emp-002', hr = 'demo-emp-003', admin = 'demo-emp-005', multi = 'demo-emp-006';
const annual = 'demo-leave-annual';
let state, entries;
const run = (key, type, payload) => {
  const result = applyDemoOperation(state, key, { type, payload }, '2026-12-07T02:00:00.000Z');
  state = result.state;
  return result.data;
};
const leave = (key = 'employee', extra = {}) => run(key, 'leave.submit', { leave_type_id: annual, start_date: '2026-12-09', end_date: '2026-12-10', hours: 16, reason: 'Fictional family time', message: 'Keep this input', ...extra });
const unchanged = (action, code) => {
  const before = structuredClone(state);
  assert.throws(action, error => error.code === code, `expected ${code}`);
  expect(state).toStrictEqual(before);
};
beforeEach(() => {
  state = seedDemoSession(); entries = new Map();
  globalThis.sessionStorage = { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
});

test('all entities use fictional IDs and validate; caller cannot mutate state via selector results', () => {
  assert.equal(validateDemoEntities(state), state);
  const selected = selectDemo(state, 'employee', 'employees', { scope: 'directory' });
  selected[0].name = 'Changed locally';
  assert.equal(state.employees[0].first_name, 'Maya');
  for (const row of selected) for (const privateField of ['personal_email', 'phone', 'address', 'emergency_name', 'fallback_approver_id', 'account_status']) assert.equal(row[privateField], undefined);
  const broken = structuredClone(state); broken.tasks[0].assignee_id = 'live-employee';
  assert.throws(() => validateDemoEntities(broken), /relationships/);
});

test('private details allow self and scoped HR; never manager, Support, or System Admin', () => {
  const row = run('employee', 'private.update', { changes: { phone: 'Fictional phone', emergency_name: 'Fictional Friend' } });
  assert.equal(row.employee_id, employee);
  assert.equal(selectDemo(state, 'employee', 'employee_private')[0].emergency_name, 'Fictional Friend');
  assert.equal(selectDemo(state, 'manager', 'employee_private', { scope: 'team' }).length, 0);
  assert.equal(selectDemo(state, 'admin', 'employee_private', { scope: 'hr' }).length, 0);
  assert.equal(selectDemo(state, 'support', 'employee_private', { scope: 'hr' }).length, 0);
  assert.equal(selectDemo(state, 'hr', 'employee_private', { scope: 'hr' }).length, 6);
  assert.equal(selectDemo(state, 'multi', 'employee_private', { scope: 'hr' }).length, 4);
  unchanged(() => run('employee', 'private.update', { employee_id: manager, changes: { phone: 'No' } }), 'denied');
  unchanged(() => run('manager', 'private.update', { employee_id: employee, changes: { phone: 'No' } }), 'denied');
  unchanged(() => run('employee', 'private.update', { changes: { manager_id: manager } }), 'validation');
  unchanged(() => run('employee', 'private.update', { changes: { personal_email: 'invalid' } }), 'validation');
  assert.equal(selectDemo(state, 'manager', 'change_history', { scope: 'team' }).length, 0);
});

test('manager employment edits require reasons and current direct-report scope; transfers reroute pending leave', () => {
  const request = leave();
  unchanged(() => run('manager', 'employment.update', { employee_id: employee, changes: { job_title: 'Senior Specialist' }, reason: ' ' }), 'validation');
  unchanged(() => run('manager', 'employment.update', { employee_id: hr, changes: { job_title: 'No' }, reason: 'Out of scope' }), 'denied');
  unchanged(() => run('manager', 'employment.update', { employee_id: employee, changes: { manager_id: employee }, reason: 'Cycle' }), 'invalid_session');
  run('manager', 'employment.update', { employee_id: employee, changes: { job_title: 'Senior Specialist', department_id: 'demo-dept-people', manager_id: multi }, reason: 'Fictional transfer' });
  assert.equal(selectDemo(state, 'employee', 'employees')[0].job_title, 'Senior Specialist');
  assert.equal(state.leave_requests[0].approver_id, multi);
  assert.equal(selectDemo(state, 'manager', 'employees', { scope: 'team' }).length, 0);
  assert.equal(selectDemo(state, 'manager', 'leave_requests', { scope: 'approvals' }).length, 0);
  unchanged(() => run('manager', 'leave.decide', { id: request.id, status: 'approved', reason: 'Former manager' }), 'denied');
  unchanged(() => run('manager', 'leave.adjust', { employee_id: employee, leave_type_id: annual, hours: 8, reason: 'Former manager' }), 'denied');
  assert.equal(selectDemo(state, 'multi', 'change_history', { scope: 'team' }).some(row => row.reason === 'Fictional transfer'), true);
});

test('HR scope is checked for both current and target department; System Administration cannot edit HR data', () => {
  unchanged(() => run('admin', 'employment.update', { employee_id: employee, changes: { job_title: 'No' }, reason: 'Admin' }), 'denied');
  unchanged(() => run('multi', 'private.update', { employee_id: admin, changes: { phone: 'No' }, reason: 'Outside HR departments' }), 'denied');
  unchanged(() => run('multi', 'employment.update', { employee_id: employee, changes: { department_id: 'demo-dept-technology' }, reason: 'Outside target HR scope' }), 'denied');
  run('hr', 'employment.update', { employee_id: employee, changes: { department_id: 'demo-dept-support' }, reason: 'Transfer' });
  unchanged(() => run('multi', 'employment.update', { employee_id: employee, changes: { job_title: 'No' }, reason: 'Outside HR departments' }), 'denied');
  run('hr', 'private.update', { employee_id: employee, changes: { address: 'Fictional street' }, reason: 'HR correction' });
  assert.equal(selectDemo(state, 'hr', 'employee_private', { scope: 'hr', employee_id: employee })[0].address, 'Fictional street');
});

test('leave decisions debit once, report invalid transitions, and approved cancellation reverses once', () => {
  const request = leave();
  assert.equal(request.approver_id, manager);
  assert.equal(demoBalance(state, employee, annual), 120);
  unchanged(() => run('employee', 'leave.decide', { id: request.id, status: 'approved', reason: 'Self approval' }), 'denied');
  unchanged(() => run('admin', 'leave.decide', { id: request.id, status: 'approved', reason: 'Not fallback' }), 'denied');
  run('manager', 'leave.decide', { id: request.id, status: 'approved', reason: 'Coverage arranged' });
  assert.equal(demoBalance(state, employee, annual), 104);
  unchanged(() => run('manager', 'leave.decide', { id: request.id, status: 'approved', reason: 'Repeat' }), 'invalid_transition');
  run('employee', 'leave.cancel', { id: request.id, reason: 'Plans changed' });
  assert.equal(demoBalance(state, employee, annual), 120);
  unchanged(() => run('employee', 'leave.cancel', { id: request.id, reason: 'Repeat' }), 'invalid_transition');
  expect(state.leave_entries.filter(row => row.leave_request_id === request.id).map(row => row.hours)).toStrictEqual([-16, 16]);
  assert.equal(state.notifications.some(row => row.employee_id === employee && row.entity_id === request.id), true);
});

test('leave uses designated fallback only, blocks overlap and validates dates, hours and current balance', () => {
  const request = leave('multi');
  assert.equal(request.approver_id, admin); assert.equal(request.approval_route, 'fallback');
  expect(selectDemo(state, 'admin', 'leave_requests', { scope: 'approvals' }).map(row => row.id)).toStrictEqual([request.id]);
  run('admin', 'leave.decide', { id: request.id, status: 'rejected', reason: 'Demo fallback decision' });
  leave();
  unchanged(() => leave(), 'conflict');
  for (const hours of [NaN, Infinity, 0, -1, 1.1, '8', 24]) unchanged(() => leave('manager', { hours }), 'validation');
  unchanged(() => leave('manager', { start_date: '2026-02-30' }), 'validation');
  assert.equal(demoWorkingHours(state, '2026-12-18', '2026-12-20'), 0);
  run('manager', 'leave.adjust', { employee_id: employee, leave_type_id: annual, hours: -112, reason: 'Demo adjustment' });
  unchanged(() => run('manager', 'leave.decide', { id: state.leave_requests[1].id, status: 'approved', reason: 'Balance changed' }), 'conflict');
});

test('attendance punches are shared, corrections retain raw events and failed sequence changes are atomic', () => {
  unchanged(() => run('employee', 'attendance.clock', { kind: 'clock_out' }), 'invalid_transition');
  run('employee', 'attendance.clock', { kind: 'clock_in' });
  unchanged(() => run('employee', 'attendance.clock', { kind: 'clock_in' }), 'invalid_transition');
  run('employee', 'attendance.clock', { kind: 'clock_out', occurred_at: '2026-12-07T10:00:00Z' });
  const original = structuredClone(state.attendance_events[0]);
  const correction = run('employee', 'correction.submit', { event_id: original.id, kind: 'clock_in', occurred_at: '2026-12-04T00:15:00Z', reason: 'Fictional missed time' });
  unchanged(() => run('employee', 'correction.decide', { id: correction.id, status: 'approved', reason: 'Self' }), 'denied');
  run('manager', 'correction.decide', { id: correction.id, status: 'approved', reason: 'Reviewed' });
  expect(state.attendance_events[0]).toStrictEqual(original);
  assert.equal(effectiveDemoEvents(state).some(row => row.id === original.id), false);
  assert.equal(selectDemo(state, 'manager', 'attendance_events', { scope: 'team' }).length, 4);
  assert.equal(selectDemo(state, 'admin', 'attendance_events', { scope: 'hr' }).length, 0);
  unchanged(() => run('manager', 'attendance.correct', { employee_id: employee, event_id: original.id, kind: 'clock_in', occurred_at: '2026-12-04T01:00:00Z', reason: 'Stale punch' }), 'invalid_transition');
});

test('immediate manager attendance edit has reason/history and cannot edit unrelated employee', () => {
  unchanged(() => run('manager', 'attendance.correct', { employee_id: hr, kind: 'clock_in', occurred_at: '2026-12-07T00:00:00Z', reason: 'No' }), 'denied');
  run('manager', 'attendance.correct', { employee_id: employee, event_id: 'demo-attendance-001', kind: 'clock_in', occurred_at: '2026-12-04T00:30:00Z', reason: 'Agreed demo correction' });
  assert.equal(selectDemo(state, 'manager', 'change_history', { scope: 'team' }).some(row => row.reason === 'Agreed demo correction'), true);
});

test('tickets retain descriptions, route to Support, restrict messages/queue writes and hide internal note history', () => {
  const ticket = run('employee', 'ticket.create', { subject: 'Fictional request', description: 'Retain all this description', category_id: 'hr', priority: 'high' });
  assert.equal(ticket.description, 'Retain all this description'); assert.equal(ticket.queue_id, 'demo-queue-support');
  assert.equal(selectDemo(state, 'hr', 'tickets', { scope: 'queue' }).length, 0);
  unchanged(() => run('admin', 'ticket.update', { id: ticket.id, changes: { status: 'resolved' }, reason: 'No' }), 'denied');
  unchanged(() => run('employee', 'ticket.message', { ticket_id: ticket.id, body: 'No', visibility: 'internal' }), 'denied');
  run('support', 'ticket.message', { ticket_id: ticket.id, body: 'Fictional internal note', visibility: 'internal' });
  const reply = run('support', 'ticket.message', { ticket_id: ticket.id, body: 'Fictional public reply', visibility: 'public' });
  expect(selectDemo(state, 'employee', 'ticket_messages', { id: reply.id }).map(row => row.body)).toStrictEqual(['Fictional public reply']);
  assert.equal(selectDemo(state, 'employee', 'ticket_messages').some(row => row.visibility === 'internal'), false);
  assert.equal(selectDemo(state, 'employee', 'change_history').some(row => row.after?.body === 'Fictional internal note'), false);
  run('support', 'ticket.update', { id: ticket.id, changes: { assignee_id: 'demo-emp-004', status: 'in_progress' }, reason: 'Triage' });
  assert.equal(selectDemo(state, 'support', 'tickets', { scope: 'queue', employee_id: employee }).some(row => row.id === ticket.id), true);
  run('support', 'ticket.update', { id: ticket.id, changes: { status: 'resolved' }, reason: 'Done' });
  unchanged(() => run('employee', 'ticket.message', { ticket_id: ticket.id, body: 'Reply', visibility: 'public' }), 'invalid_transition');
});

test('tasks use stable employee references, scoped assignment and explicit status transitions', () => {
  unchanged(() => run('employee', 'task.create', { title: 'No', assignee_id: hr, priority: 'high', due_date: '2026-12-10' }), 'denied');
  const task = run('manager', 'task.create', { title: 'Shared demo task', assignee_id: employee, priority: 'critical', due_date: '2026-12-10' });
  assert.equal(selectDemo(state, 'employee', 'tasks').some(row => row.id === task.id), true);
  run('employee', 'task.update', { id: task.id, changes: { status: 'in_progress' }, reason: 'Started' });
  run('manager', 'task.update', { id: task.id, changes: { status: 'done' }, reason: 'Reviewed' });
  unchanged(() => run('employee', 'task.update', { id: task.id, changes: { status: 'in_progress' }, reason: 'Invalid' }), 'invalid_transition');
  assert.equal(selectDemo(state, 'manager', 'tasks', { scope: 'team' }).find(row => row.id === task.id).status, 'done');
});

test('policy versions retain acknowledgments; draft/archive/audience and HR scope are explicit', () => {
  const ack = run('employee', 'policy.acknowledge', { id: 'demo-policy-001' });
  unchanged(() => run('employee', 'policy.acknowledge', { id: ack.policy_id }), 'invalid_transition');
  unchanged(() => run('multi', 'policy.archive', { id: ack.policy_id, reason: 'Outside full audience' }), 'denied');
  const draft = run('hr', 'policy.save', { id: ack.policy_id, title: 'Updated fictional guide', body: 'Fictional version two', audience_department_ids: [], effective_date: '2026-12-07', acknowledgement_required: true, reason: 'New version' });
  assert.equal(draft.version, 2); assert.equal(selectDemo(state, 'employee', 'policies').length, 0);
  unchanged(() => run('employee', 'policy.acknowledge', { id: draft.id }), 'denied');
  run('hr', 'policy.publish', { id: draft.id, reason: 'Publish demo version' });
  const nextAck = run('employee', 'policy.acknowledge', { id: draft.id });
  assert.equal(nextAck.version, 2); assert.equal(state.policy_acknowledgments[0].version, 1);
  assert.equal(selectDemo(state, 'employee', 'change_history').some(row => row.entity_type === 'policies'), false);
  run('hr', 'policy.archive', { id: draft.id, reason: 'Retire demo guide' });
  assert.equal(selectDemo(state, 'employee', 'policies').length, 0);
});

test('holiday and department changes stay fictional; ledger/settings have explicit HR scope', () => {
  unchanged(() => run('admin', 'holiday.save', { name: 'No', date: '2026-12-08', paid: true, reason: 'No' }), 'denied');
  const holiday = run('hr', 'holiday.save', { name: 'Another fictional company day', date: '2026-12-08', paid: true, reason: 'Demo calendar' });
  assert.equal(selectDemo(state, 'employee', 'holidays').some(row => row.id === holiday.id), true);
  assert.equal(demoWorkingHours(state, '2026-12-08', '2026-12-08'), 0);
  run('hr', 'department.save', { id: 'demo-dept-operations', name: 'Fictional Operations', reason: 'Rename' });
  assert.equal(selectDemo(state, 'employee', 'employees')[0].department, 'Fictional Operations');
  run('hr', 'leave_type.update', { id: annual, allow_negative: true, reason: 'Demo policy' });
  assert.equal(state.leave_types[0].allow_negative, true);
});

test('store persists shared entities through remounts, new module imports and reset; failures retain saved state and drafts', async () => {
  let notifications = 0;
  const unsubscribe = subscribeDemoSession(() => notifications++);
  const input = { title: 'Session task', description: 'Keep draft', priority: 'medium', due_date: '2026-12-10' };
  const saved = dispatchDemoOperation('employee', { type: 'task.create', payload: input });
  assert.ok(saved.id.startsWith('demo-task-'));
  const reloaded = await import(`../fixtures/demo/demoStore.js?refresh=${Date.now()}`);
  assert.ok((await reloaded.readDemoEntities('employee', 'tasks')).some(row => row.id === saved.id));
  assert.equal(reloaded.readDemoEntities('admin', 'tasks').some(row => row.id === saved.id), false);
  const before = entries.get(DEMO_SESSION_KEY);
  const draft = { ...input, title: '   ' };
  const failed = executeDemoOperation('employee', { type: 'task.create', payload: draft });
  assert.equal(failed.ok, false); assert.equal(failed.error.code, 'validation'); assert.ok(failed.error.fieldErrors.title);
  assert.equal(draft.title, '   '); assert.equal(entries.get(DEMO_SESSION_KEY), before);
  const restoredWrite = sessionStorage.setItem;
  sessionStorage.setItem = () => { throw new Error('Quota'); };
  assert.equal(executeDemoOperation('employee', { type: 'task.create', payload: input }).error.code, 'storage');
  assert.equal(entries.get(DEMO_SESSION_KEY), before);
  sessionStorage.setItem = restoredWrite;
  resetDemoSession(); expect(readDemoSession()).toStrictEqual(seedDemoSession()); assert.equal(notifications, 2);
  unsubscribe();
});

test('notification reads are scoped, legacy view adapters do not leak aliases into canonical records', () => {
  const command = legacyDemoTaskCommand(state, 'employee', { title: 'Legacy form', priority: 'URGENT', dueDate: '2026-12-09T00:00:00Z', assignee: { id: 'me' }, reporter: { id: 'me' } });
  const task = run('employee', command.type, command.payload);
  assert.equal(task.priority, 'critical'); assert.equal(task.assignee_id, employee);
  const view = legacyDemoAppData(state, 'employee').tasks.find(row => row.id === task.id);
  assert.equal(view.assignee.id, 'me'); assert.equal(view.assignee.name, 'Maya Solis');
  unchanged(() => run('manager', 'notification.read', { id: `demo-notification-${employee}` }), 'denied');
  run('employee', 'notification.read', {});
  assert.ok(selectDemo(state, 'employee', 'notifications').every(row => row.is_read));
  assert.ok(selectDemo(state, 'manager', 'notifications').some(row => !row.is_read));
});

test('F02 empty sessions upgrade without losing profile/preferences; unknown legacy data is never silently replaced', () => {
  const old = seedDemoSession();
  for (const field of Object.keys(old)) if (!['version', 'employees', 'profiles', 'appData', 'preferences'].includes(field)) delete old[field];
  old.profiles[employee].first_name = 'Maya Edited'; old.preferences[employee] = { example: true };
  entries.set(DEMO_SESSION_KEY, JSON.stringify(old));
  assert.equal(readDemoSession().profiles[employee].first_name, 'Maya Edited');
  expect(readDemoSession().preferences[employee]).toStrictEqual({ example: true });
  old.appData[employee] = { tasks: [{ id: 'unknown-historical-task' }] };
  const raw = JSON.stringify(old); entries.set(DEMO_SESSION_KEY, raw);
  assert.throws(readDemoSession, /Legacy demo workflows need an explicit reset/);
  assert.equal(entries.get(DEMO_SESSION_KEY), raw);
});

test('F02 self tasks and pending leave upgrade atomically to canonical shared entities with stable ID mapping', () => {
  const old = seedDemoSession();
  for (const field of Object.keys(old)) if (!['version', 'employees', 'profiles', 'appData', 'preferences'].includes(field)) delete old[field];
  old.appData[employee] = { tasks: [{ id: 'TASK-old', employeeId: employee, title: 'Migrated fictional task', status: 'OPEN', priority: 'HIGH', assignee: { id: 'me' }, reporter: { id: 'me' }, dueDate: '2026-12-10T00:00:00Z', createdDate: '2026-12-07T00:00:00Z' }], leaveRequests: [{ id: 'lr-old', employeeId: employee, status: 'pending', leaveType: 'Annual Leave', dateFrom: '2026-12-09', dateTo: '2026-12-09', reason: 'Fictional leave', message: 'Retained message', recipients: [], attachments: [] }] };
  entries.set(DEMO_SESSION_KEY, JSON.stringify(old));
  const upgraded = readDemoSession();
  const taskId = upgraded.legacy_id_map[`${employee}:TASK-old`];
  assert.equal(upgraded.tasks.find(row => row.id === taskId).assignee_id, employee);
  assert.equal(upgraded.leave_requests[0].message, 'Retained message');
  expect(upgraded.appData).toStrictEqual({});
  expect(readDemoSession()).toStrictEqual(upgraded);
});

test('history filters resolve employee ownership without widening scope or leaking private notes', () => {
  run('manager', 'leave.adjust', { employee_id: employee, leave_type_id: annual, hours: 8, reason: 'Specific employee adjustment' });
  const records = selectDemo(state, 'manager', 'change_history', { scope: 'team', employee_id: employee });
  assert.equal(records.length, 1);
  assert.equal(records[0].reason, 'Specific employee adjustment');
  expect(selectDemo(state, 'manager', 'change_history', { scope: 'team', id: records[0].id })).toStrictEqual(records);
  assert.equal(selectDemo(state, 'manager', 'change_history', { scope: 'team', employee_id: hr }).length, 0);
});

test('Support cannot read or change a ticket in another queue', () => {
  state.queues.push({ id: 'demo-queue-other', name: 'Other fictional queue', member_ids: [], category_ids: ['it'] });
  state.tickets.push({ ...state.tickets[0], id: 'demo-ticket-other', queue_id: 'demo-queue-other', requester_id: manager });
  validateDemoEntities(state);
  assert.equal(selectDemo(state, 'support', 'tickets', { scope: 'queue' }).some(row => row.id === 'demo-ticket-other'), false);
  unchanged(() => run('support', 'ticket.update', { id: 'demo-ticket-other', changes: { status: 'resolved' }, reason: 'Wrong queue' }), 'denied');
  unchanged(() => run('support', 'ticket.message', { ticket_id: 'demo-ticket-other', body: 'Wrong queue', visibility: 'public' }), 'denied');
});

test('corrupt attendance chains and foreign notification targets fail before persistence', () => {
  const corrupt = structuredClone(state);
  corrupt.attendance_events[0].supersedes_id = corrupt.attendance_events[0].id;
  assert.throws(() => validateDemoEntities(corrupt), /replacement/);
  corrupt.attendance_events[0].supersedes_id = null;
  corrupt.attendance_events[1].kind = 'clock_in';
  assert.throws(() => validateDemoEntities(corrupt), /timeline/);
  const invalidTarget = structuredClone(state);
  invalidTarget.notifications[0].entity_type = 'tickets'; invalidTarget.notifications[0].entity_id = 'real-ticket';
  assert.throws(() => validateDemoEntities(invalidTarget), /notification target/);
});
