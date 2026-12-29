import { demoDate, demoHours, demoText, demoTimestamp, DEMO_PRIORITIES, requireDemo, validateDemoEntities } from './demoContracts.js';
import { demoActor, demoApprover, demoBalance, effectiveDemoEvents, inDemoScope, selectDemo } from './demoSelectors.js';

const copy = value => structuredClone(value);
const fields = (value, allowed) => requireDemo(value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => allowed.includes(key)), 'validation', 'Unsupported demo fields.');
const transition = (row, next, graph) => requireDemo(graph[row.status]?.includes(next), 'invalid_transition', `Cannot change ${row.status} to ${next}.`);
const localDate = timestamp => new Date(Date.parse(timestamp) + 8 * 3600000).toISOString().slice(0, 10);

export function demoWorkingHours(state, start, end) {
  demoDate(start, 'start_date'); demoDate(end, 'end_date');
  requireDemo(start <= end && (Date.parse(end) - Date.parse(start)) / 86400000 <= 366, 'validation', 'Choose an ordered date range of at most one year.');
  let hours = 0;
  for (let day = Date.parse(start); day <= Date.parse(end); day += 86400000) {
    const date = new Date(day);
    if (![0, 6].includes(date.getUTCDay()) && !state.holidays.some(row => row.date === date.toISOString().slice(0, 10))) hours += 8;
  }
  return hours;
}

// Pure transaction: failure leaves the caller's state and draft untouched.
export function applyDemoOperation(previous, key, command, now = new Date().toISOString()) {
  const state = copy(previous);
  validateDemoEntities(state);
  const actor = demoActor(state, key);
  const created_at = demoTimestamp(now);
  fields(command, ['type', 'payload']);
  const p = command.payload || {};
  const newId = kind => `demo-${kind}-${++state.sequence}`;
  const find = (entity, id) => {
    const row = state[entity].find(row => row.id === id);
    requireDemo(row, 'not_found', `Fictional ${entity} record was not found.`);
    return row;
  };
  const history = (entity_type, row, before, reason) => state.change_history.push({ id: newId('history'), actor_id: actor.id, entity_type, entity_id: row.id, action: command.type, reason, before: before ? copy(before) : null, after: copy(row), created_at });
  const notify = (employee_id, entity_type, row, title) => state.notifications.push({ id: newId('notification'), employee_id, type: entity_type.startsWith('leave') ? 'leave' : entity_type === 'tasks' ? 'task' : 'system', title, message: 'Fictional demo workflow updated in this tab.', is_read: false, entity_type, entity_id: row.id, created_at });
  const manage = (id, hrCapability) => {
    requireDemo(inDemoScope(state, actor, id, 'team') || actor.can(hrCapability) && inDemoScope(state, actor, id, 'hr'), 'denied', 'This fictional employee is outside your editable scope.');
  };
  const queueAgent = ticket => actor.can('support.workspace') && state.queues.some(queue => queue.id === ticket.queue_id && queue.member_ids.includes(actor.id));
  const policyScope = audience => requireDemo(actor.can('policy.publish') && actor.can('hr.workspace') && (audience.length ? audience.every(id => actor.department_ids.includes(id)) : actor.department_ids.length === state.departments.length), 'denied', 'Policy audience is outside your demo HR scope.');
  const appendPunch = (employee_id, kind, occurred_at, event_id = null) => {
    requireDemo(['clock_in', 'clock_out'].includes(kind), 'validation', 'Choose clock_in or clock_out.');
    occurred_at = demoTimestamp(occurred_at);
    if (event_id) {
      const old = find('attendance_events', event_id);
      requireDemo(old.employee_id === employee_id && old.kind === kind && effectiveDemoEvents(state).some(row => row.id === event_id), 'invalid_transition', 'Only a current punch of this employee and kind can be replaced.');
    }
    const row = { id: newId('attendance'), employee_id, kind, occurred_at, timezone: 'Asia/Manila', supersedes_id: event_id };
    state.attendance_events.push(row);
    const events = effectiveDemoEvents(state).filter(event => event.employee_id === employee_id);
    requireDemo(events.every((event, index) => event.kind === (index % 2 ? 'clock_out' : 'clock_in') && (!index || event.occurred_at > events[index - 1].occurred_at)), 'invalid_transition', 'Punches must alternate clock in and clock out in timestamp order.');
    return row;
  };
  let result;
  switch (command.type) {
    case 'private.update': {
      fields(p, ['employee_id', 'changes', 'reason']);
      const employee_id = p.employee_id || actor.id;
      requireDemo(employee_id === actor.id && actor.can('profile.self') || actor.can('employee.update_employment') && inDemoScope(state, actor, employee_id, 'hr'), 'denied', 'Only your own or scoped HR private details can be edited.');
      fields(p.changes, ['personal_email', 'phone', 'address', 'emergency_name', 'emergency_relationship', 'emergency_phone', 'preferred_name', 'pronouns', 'date_of_birth']);
      requireDemo(Object.keys(p.changes).length, 'validation', 'Choose a private detail to update.');
      const changes = {};
      for (const [field, value] of Object.entries(p.changes)) {
        requireDemo(typeof value === 'string' && value.length <= 500, 'validation', `Enter valid ${field}.`, { [field]: 'Use at most 500 characters.' });
        changes[field] = value.trim();
      }
      requireDemo(!changes.personal_email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(changes.personal_email), 'validation', 'Enter a valid personal email.', { personal_email: 'Enter a valid email address.' });
      if (changes.date_of_birth) demoDate(changes.date_of_birth, 'date_of_birth');
      const row = state.employee_private.find(row => row.employee_id === employee_id);
      const before = copy(row);
      Object.assign(row, changes);
      history('employee_private', row, before, employee_id === actor.id && p.reason === undefined ? 'Self-service demo details' : demoText(p.reason, 'reason'));
      result = row; break;
    }
    case 'employment.update': {
      fields(p, ['employee_id', 'changes', 'reason']);
      manage(p.employee_id, 'employee.update_employment');
      const reason = demoText(p.reason, 'reason');
      fields(p.changes, ['job_title', 'department_id', 'manager_id']);
      requireDemo(Object.keys(p.changes).length, 'validation', 'Choose an employment field to update.');
      const row = find('employees', p.employee_id), before = copy(row);
      if ('job_title' in p.changes) row.job_title = demoText(p.changes.job_title, 'job_title', 100);
      if ('department_id' in p.changes) {
        const dept = find('departments', p.changes.department_id);
        requireDemo(inDemoScope(state, actor, row.id, 'team') || actor.department_ids.includes(dept.id), 'denied', 'New department is outside your demo HR scope.');
        row.department_id = dept.id; row.department = dept.name;
      }
      if ('manager_id' in p.changes) {
        if (p.changes.manager_id !== null) {
          const manager = find('employees', p.changes.manager_id);
          requireDemo(Object.keys(state.profiles).includes(manager.id), 'validation', 'Choose a fictional manager.');
        }
        row.manager_id = p.changes.manager_id;
      }
      validateDemoEntities(state);
      for (const request of state.leave_requests.filter(request => request.employee_id === row.id && request.status === 'pending')) {
        const prior = copy(request);
        Object.assign(request, demoApprover(state, row.id));
        history('leave_requests', request, prior, reason);
        notify(request.approver_id, 'leave_requests', request, 'Demo leave routed to you');
      }
      for (const correction of state.attendance_corrections.filter(correction => correction.employee_id === row.id && correction.status === 'pending')) {
        const route = demoApprover(state, row.id);
        requireDemo(route.approval_route === 'manager', 'routing', 'Resolve pending attendance corrections before removing the demo manager.');
        const prior = copy(correction); correction.approver_id = route.approver_id;
        history('attendance_corrections', correction, prior, reason);
      }
      history('employees', row, before, reason); result = row; break;
    }
    case 'department.save': {
      fields(p, ['id', 'name', 'reason']);
      requireDemo(actor.can('employee.update_employment') && actor.department_ids.length === state.departments.length, 'denied', 'Company-wide demo HR scope is required.');
      const before = p.id ? copy(find('departments', p.id)) : null;
      const row = before ? find('departments', p.id) : { id: newId('department') };
      row.name = demoText(p.name, 'name', 100);
      requireDemo(!state.departments.some(dept => dept.id !== row.id && dept.name.toLowerCase() === row.name.toLowerCase()), 'validation', 'Department name already exists.');
      if (!before) { state.departments.push(row); state.scopes[key].department_ids.push(row.id); }
      state.employees.filter(person => person.department_id === row.id).forEach(person => { person.department = row.name; });
      history('departments', row, before, demoText(p.reason, 'reason')); result = row; break;
    }
    case 'leave.submit': {
      fields(p, ['leave_type_id', 'start_date', 'end_date', 'hours', 'reason', 'message']);
      requireDemo(actor.can('time.self'), 'denied', 'Own demo time access is required.');
      const type = find('leave_types', p.leave_type_id);
      const maximum = demoWorkingHours(state, p.start_date, p.end_date);
      const hours = demoHours(p.hours ?? maximum);
      requireDemo(hours <= maximum, 'validation', 'Requested hours exceed the demo working hours in this range.', { hours: `Use at most ${maximum} hours.` });
      requireDemo(!state.leave_requests.some(row => row.employee_id === actor.id && ['pending', 'approved'].includes(row.status) && row.start_date <= p.end_date && row.end_date >= p.start_date), 'conflict', 'This demo leave overlaps an existing request.');
      requireDemo(type.allow_negative || demoBalance(state, actor.id, type.id) >= hours, 'validation', 'Insufficient demo leave hours.', { hours: 'Reduce the requested hours.' });
      requireDemo(p.message === undefined || typeof p.message === 'string' && p.message.length <= 2000, 'validation', 'Message must be at most 2000 characters.');
      const row = { id: newId('leave'), employee_id: actor.id, leave_type_id: type.id, start_date: p.start_date, end_date: p.end_date, hours, reason: demoText(p.reason, 'reason'), message: p.message || '', ...demoApprover(state, actor.id), status: 'pending', created_at };
      state.leave_requests.push(row); history('leave_requests', row, null, row.reason);
      notify(row.approver_id, 'leave_requests', row, 'Demo leave awaiting your decision'); result = row; break;
    }
    case 'leave.decide':
    case 'leave.cancel': {
      fields(p, command.type === 'leave.cancel' ? ['id', 'reason'] : ['id', 'status', 'reason']);
      const row = find('leave_requests', p.id), before = copy(row);
      const reason = demoText(p.reason, 'reason');
      if (command.type === 'leave.cancel') {
        requireDemo(actor.can('time.self') && row.employee_id === actor.id, 'denied', 'Only the requester can cancel demo leave.');
        transition(row, 'cancelled', { pending: ['cancelled'], approved: ['cancelled'] });
        row.status = 'cancelled';
      } else {
        requireDemo(selectDemo(state, key, 'leave_requests', { scope: 'approvals' }).some(request => request.id === row.id), 'denied', 'Only the routed demo approver can decide this request.');
        transition(row, p.status, { pending: ['approved', 'rejected'] });
        row.status = p.status;
        if (row.status === 'approved') requireDemo(find('leave_types', row.leave_type_id).allow_negative || demoBalance(state, row.employee_id, row.leave_type_id) >= row.hours, 'conflict', 'Demo leave balance is no longer sufficient.');
      }
      row.decision_reason = reason; row.updated_at = created_at;
      if (row.status === 'approved' || before.status === 'approved') {
        const entry = { id: newId('ledger'), employee_id: row.employee_id, leave_type_id: row.leave_type_id, hours: row.status === 'approved' ? -row.hours : row.hours, kind: row.status === 'approved' ? 'usage' : 'reversal', leave_request_id: row.id, reason, created_at };
        state.leave_entries.push(entry); history('leave_entries', entry, null, reason);
      }
      history('leave_requests', row, before, reason); notify(row.employee_id, 'leave_requests', row, `Demo leave ${row.status}`); result = row; break;
    }
    case 'leave.adjust': {
      fields(p, ['employee_id', 'leave_type_id', 'hours', 'reason']);
      manage(p.employee_id, 'leave.adjust');
      const type = find('leave_types', p.leave_type_id), hours = demoHours(p.hours, true), reason = demoText(p.reason, 'reason');
      requireDemo(type.allow_negative || demoBalance(state, p.employee_id, type.id) + hours >= 0, 'validation', 'Adjustment would create a negative demo balance.');
      const row = { id: newId('ledger'), employee_id: p.employee_id, leave_type_id: type.id, hours, kind: 'adjustment', leave_request_id: null, reason, created_at };
      state.leave_entries.push(row); history('leave_entries', row, null, reason); notify(row.employee_id, 'leave_entries', row, 'Demo leave balance adjusted'); result = row; break;
    }
    case 'leave_type.update': {
      fields(p, ['id', 'allow_negative', 'reason']);
      requireDemo(actor.can('leave.policy.manage') && actor.department_ids.length === state.departments.length, 'denied', 'Company-wide demo HR scope is required.');
      requireDemo(typeof p.allow_negative === 'boolean', 'validation', 'Choose a boolean negative-balance setting.');
      const row = find('leave_types', p.id), before = copy(row);
      row.allow_negative = p.allow_negative;
      requireDemo(row.allow_negative || state.employees.every(person => demoBalance(state, person.id, row.id) >= 0), 'conflict', 'Resolve negative demo balances first.');
      history('leave_types', row, before, demoText(p.reason, 'reason')); result = row; break;
    }
    case 'attendance.clock': {
      fields(p, ['kind', 'occurred_at']);
      requireDemo(actor.can('time.self'), 'denied', 'Own demo attendance access is required.');
      const timestamp = demoTimestamp(p.occurred_at || created_at);
      requireDemo(!state.leave_requests.some(row => row.employee_id === actor.id && row.status === 'approved' && row.start_date <= localDate(timestamp) && row.end_date >= localDate(timestamp)), 'conflict', 'Clocking is unavailable during approved demo leave.');
      const row = appendPunch(actor.id, p.kind, timestamp);
      history('attendance_events', row, null, 'Self-service demo clock'); result = row; break;
    }
    case 'attendance.correct':
    case 'correction.submit': {
      fields(p, ['employee_id', 'kind', 'occurred_at', 'event_id', 'reason']);
      const employee_id = command.type === 'correction.submit' ? actor.id : p.employee_id;
      const reason = demoText(p.reason, 'reason');
      if (command.type === 'attendance.correct') {
        manage(employee_id, 'employee.update_employment');
        const row = appendPunch(employee_id, p.kind, p.occurred_at, p.event_id);
        history('attendance_events', row, p.event_id ? find('attendance_events', p.event_id) : null, reason); result = row;
      } else {
        requireDemo(actor.can('time.self') && (!p.employee_id || p.employee_id === actor.id), 'denied', 'Only your own demo correction can be requested.');
        const route = demoApprover(state, actor.id);
        requireDemo(route.approval_route === 'manager', 'routing', 'A demo manager is required to review attendance corrections.');
        requireDemo(['clock_in', 'clock_out'].includes(p.kind), 'validation', 'Choose clock_in or clock_out.');
        const row = { id: newId('correction'), employee_id, kind: p.kind, occurred_at: demoTimestamp(p.occurred_at), event_id: p.event_id || null, reason, status: 'pending', approver_id: route.approver_id, created_at };
        requireDemo(!state.attendance_corrections.some(other => other.status === 'pending' && other.employee_id === employee_id && other.kind === row.kind && localDate(other.occurred_at) === localDate(row.occurred_at)), 'conflict', 'A correction for this demo punch is already pending.');
        state.attendance_corrections.push(row); history('attendance_corrections', row, null, reason); notify(row.approver_id, 'attendance_corrections', row, 'Demo correction awaiting review'); result = row;
      }
      break;
    }
    case 'correction.decide': {
      fields(p, ['id', 'status', 'reason']);
      const row = find('attendance_corrections', p.id), before = copy(row), reason = demoText(p.reason, 'reason');
      requireDemo(selectDemo(state, key, 'attendance_corrections', { scope: 'approvals' }).some(item => item.id === row.id), 'denied', 'Only the current demo manager can review this correction.');
      transition(row, p.status, { pending: ['approved', 'rejected'] });
      if (p.status === 'approved') {
        const event = appendPunch(row.employee_id, row.kind, row.occurred_at, row.event_id);
        history('attendance_events', event, row.event_id ? find('attendance_events', row.event_id) : null, reason);
        row.applied_event_id = event.id;
      }
      row.status = p.status; row.decision_reason = reason;
      history('attendance_corrections', row, before, reason); notify(row.employee_id, 'attendance_corrections', row, `Demo correction ${row.status}`); result = row; break;
    }
    case 'ticket.create': {
      fields(p, ['subject', 'description', 'category_id', 'priority']);
      requireDemo(actor.can('ticket.self'), 'denied', 'Own demo ticket access is required.');
      const queue = state.queues.find(row => row.id === 'demo-queue-support' && row.category_ids.includes(p.category_id));
      requireDemo(queue && DEMO_PRIORITIES.tickets.includes(p.priority), 'validation', 'Choose a supported ticket category and priority.');
      const row = { id: newId('ticket'), requester_id: actor.id, queue_id: queue.id, assignee_id: null, subject: demoText(p.subject, 'subject', 200), description: demoText(p.description, 'description'), category_id: p.category_id, priority: p.priority, status: 'open', created_at, updated_at: created_at };
      state.tickets.push(row); history('tickets', row, null, 'Demo ticket submitted to Support');
      queue.member_ids.forEach(id => notify(id, 'tickets', row, 'Demo ticket received by Support')); result = row; break;
    }
    case 'ticket.update': {
      fields(p, ['id', 'changes', 'reason']); fields(p.changes, ['assignee_id', 'status', 'priority']);
      const row = find('tickets', p.id), before = copy(row), reason = demoText(p.reason, 'reason');
      requireDemo(queueAgent(row) && actor.can('ticket.triage'), 'denied', 'Only a member of this demo Support queue can update the ticket.');
      requireDemo(Object.keys(p.changes).length, 'validation', 'Choose a ticket field to update.');
      if ('assignee_id' in p.changes) requireDemo(p.changes.assignee_id === null || find('queues', row.queue_id).member_ids.includes(p.changes.assignee_id), 'validation', 'Assignee must be a member of this demo queue.');
      if ('priority' in p.changes) requireDemo(DEMO_PRIORITIES.tickets.includes(p.changes.priority), 'validation', 'Choose urgent, high or normal ticket priority.');
      if ('status' in p.changes) {
        transition(row, p.changes.status, { open: ['in_progress', 'escalated', 'resolved'], in_progress: ['waiting', 'escalated', 'resolved'], waiting: ['in_progress', 'escalated', 'resolved'], escalated: ['in_progress', 'resolved'], resolved: ['open'] });
        requireDemo(p.changes.status !== 'escalated' || actor.can('ticket.escalate'), 'denied', 'Demo ticket escalation access is required.');
      }
      Object.assign(row, p.changes, { updated_at: created_at }); history('tickets', row, before, reason); notify(row.requester_id, 'tickets', row, `Demo ticket ${row.status}`); result = row; break;
    }
    case 'ticket.message': {
      fields(p, ['ticket_id', 'body', 'visibility']);
      const ticket = find('tickets', p.ticket_id), agent = queueAgent(ticket);
      requireDemo(agent || actor.can('ticket.self') && ticket.requester_id === actor.id, 'denied', 'This demo ticket is outside your scope.');
      requireDemo(p.visibility === 'public' || p.visibility === 'internal' && agent, 'denied', 'Only demo queue members can add internal notes.');
      requireDemo(ticket.status !== 'resolved', 'invalid_transition', 'Reopen this demo ticket before adding a message.');
      const row = { id: newId('message'), ticket_id: ticket.id, author_id: actor.id, body: demoText(p.body, 'body'), visibility: p.visibility, created_at };
      state.ticket_messages.push(row); ticket.updated_at = created_at; history('ticket_messages', row, null, 'Demo message added');
      if (row.visibility === 'public') notify(ticket.requester_id === actor.id ? (ticket.assignee_id || find('queues', ticket.queue_id).member_ids[0]) : ticket.requester_id, 'tickets', ticket, 'New public demo ticket message');
      result = row; break;
    }
    case 'task.create': {
      fields(p, ['title', 'description', 'assignee_id', 'priority', 'due_date', 'labels', 'issue_type']);
      const assignee_id = p.assignee_id || actor.id;
      requireDemo(actor.can('task.self') && (assignee_id === actor.id || actor.can('task.assign_team') && inDemoScope(state, actor, assignee_id, 'team')), 'denied', 'Assign demo tasks only to yourself or a current direct report.');
      requireDemo(DEMO_PRIORITIES.tasks.includes(p.priority), 'validation', 'Choose critical, high, medium or low task priority.');
      requireDemo(p.description === undefined || typeof p.description === 'string' && p.description.length <= 2000, 'validation', 'Description must be at most 2000 characters.');
      requireDemo(p.labels === undefined || Array.isArray(p.labels) && p.labels.every(label => typeof label === 'string' && label.length <= 50), 'validation', 'Use text labels of at most 50 characters.');
      requireDemo(p.issue_type === undefined || ['Task', 'Bug', 'Question', 'Feature', 'Story'].includes(p.issue_type), 'validation', 'Choose a supported task type.');
      const row = { id: newId('task'), title: demoText(p.title, 'title', 200), description: p.description || '', assignee_id, creator_id: actor.id, reporter_id: actor.id, priority: p.priority, due_date: demoDate(p.due_date, 'due_date'), labels: copy(p.labels || []), issue_type: p.issue_type || 'Task', status: 'open', created_at };
      state.tasks.push(row); history('tasks', row, null, 'Demo task created'); notify(assignee_id, 'tasks', row, 'Demo task assigned'); result = row; break;
    }
    case 'task.update': {
      fields(p, ['id', 'changes', 'reason']); fields(p.changes, ['assignee_id', 'status', 'priority', 'due_date', 'title', 'description']);
      const row = find('tasks', p.id), before = copy(row), reason = demoText(p.reason, 'reason');
      requireDemo(actor.can('task.self') && (row.assignee_id === actor.id || row.creator_id === actor.id || actor.can('task.assign_team') && inDemoScope(state, actor, row.assignee_id, 'team')), 'denied', 'This demo task is outside your scope.');
      requireDemo(Object.keys(p.changes).length, 'validation', 'Choose a task field to update.');
      if ('assignee_id' in p.changes) requireDemo(actor.can('task.assign_team') && (p.changes.assignee_id === actor.id || inDemoScope(state, actor, p.changes.assignee_id, 'team')), 'denied', 'Reassignment requires current demo team scope.');
      if ('status' in p.changes) transition(row, p.changes.status, { open: ['in_progress', 'blocked', 'done'], in_progress: ['blocked', 'done'], blocked: ['open', 'in_progress'], done: ['open'] });
      if ('priority' in p.changes) requireDemo(DEMO_PRIORITIES.tasks.includes(p.changes.priority), 'validation', 'Choose a supported task priority.');
      if ('due_date' in p.changes) demoDate(p.changes.due_date, 'due_date');
      if ('title' in p.changes) demoText(p.changes.title, 'title', 200);
      if ('description' in p.changes) requireDemo(typeof p.changes.description === 'string' && p.changes.description.length <= 2000, 'validation', 'Description must be at most 2000 characters.');
      Object.assign(row, p.changes); history('tasks', row, before, reason); notify(row.assignee_id, 'tasks', row, 'Demo task updated'); result = row; break;
    }
    case 'holiday.save': {
      fields(p, ['id', 'name', 'date', 'paid', 'reason']);
      requireDemo(actor.can('holiday.manage') && actor.department_ids.length === state.departments.length, 'denied', 'Company-wide demo HR scope is required.');
      const before = p.id ? copy(find('holidays', p.id)) : null, row = before ? find('holidays', p.id) : { id: newId('holiday') };
      requireDemo(typeof p.paid === 'boolean', 'validation', 'Choose whether this demo holiday is paid.');
      Object.assign(row, { name: demoText(p.name, 'name', 100), date: demoDate(p.date), paid: p.paid });
      requireDemo(!state.holidays.some(other => other.id !== row.id && other.date === row.date), 'conflict', 'A demo holiday already exists on that date.');
      if (!before) state.holidays.push(row);
      history('holidays', row, before, demoText(p.reason, 'reason')); result = row; break;
    }
    case 'policy.save': {
      fields(p, ['id', 'title', 'body', 'audience_department_ids', 'effective_date', 'acknowledgement_required', 'reason']);
      requireDemo(Array.isArray(p.audience_department_ids), 'validation', 'Choose a demo policy audience.'); policyScope(p.audience_department_ids);
      const before = p.id ? copy(find('policies', p.id)) : null;
      if (before) { policyScope(before.audience_department_ids); requireDemo(before.status !== 'archived', 'invalid_transition', 'Archived demo policies cannot be edited.'); }
      requireDemo(typeof p.acknowledgement_required === 'boolean', 'validation', 'Choose whether acknowledgment is required.');
      const row = { id: before?.id || newId('policy'), title: demoText(p.title, 'title', 200), body: demoText(p.body, 'body', 10000), audience_department_ids: [...new Set(p.audience_department_ids)], effective_date: demoDate(p.effective_date), acknowledgement_required: p.acknowledgement_required, version: before ? before.version + 1 : 1, status: 'draft', created_at: before?.created_at || created_at };
      if (before) state.policies[state.policies.findIndex(policy => policy.id === row.id)] = row; else state.policies.push(row);
      history('policies', row, before, demoText(p.reason, 'reason')); result = row; break;
    }
    case 'policy.publish':
    case 'policy.archive': {
      fields(p, ['id', 'reason']);
      const row = find('policies', p.id), before = copy(row); policyScope(row.audience_department_ids);
      const next = command.type === 'policy.publish' ? 'published' : 'archived';
      transition(row, next, { draft: ['published', 'archived'], published: ['archived'] }); row.status = next;
      history('policies', row, before, demoText(p.reason, 'reason'));
      if (next === 'published') state.employees.filter(person => !row.audience_department_ids.length || row.audience_department_ids.includes(person.department_id)).forEach(person => notify(person.id, 'policies', row, 'Demo policy published'));
      result = row; break;
    }
    case 'policy.acknowledge': {
      fields(p, ['id']);
      const policy = find('policies', p.id);
      requireDemo(selectDemo(state, key, 'policies').some(row => row.id === policy.id) && policy.acknowledgement_required && policy.effective_date <= localDate(created_at), 'denied', 'This demo policy is not available for acknowledgment.');
      requireDemo(!state.policy_acknowledgments.some(row => row.policy_id === policy.id && row.employee_id === actor.id && row.version === policy.version), 'invalid_transition', 'This demo policy version is already acknowledged.');
      const row = { id: newId('acknowledgment'), policy_id: policy.id, version: policy.version, employee_id: actor.id, created_at };
      state.policy_acknowledgments.push(row); history('policy_acknowledgments', row, null, 'Demo policy acknowledged'); result = row; break;
    }
    case 'notification.read': {
      fields(p, ['id']); requireDemo(actor.can('notification.read'), 'denied', 'Own notification access is required.');
      const rows = p.id ? [find('notifications', p.id)] : state.notifications.filter(row => row.employee_id === actor.id);
      requireDemo(rows.every(row => row.employee_id === actor.id), 'denied', 'Only your own demo notifications can be marked read.');
      rows.forEach(row => { row.is_read = true; }); result = rows; break;
    }
    default: requireDemo(false, 'validation', 'Unsupported demo operation.');
  }
  validateDemoEntities(state);
  return { state, data: copy(result) };
}
