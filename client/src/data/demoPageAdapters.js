import { requireDemo } from './demoContracts.js';
import { demoActor, selectDemo } from './demoSelectors.js';

// Temporary view adapters for existing consumers; canonical entities never store fixture aliases.
export function legacyDemoAppData(state, persona) {
  const actor = demoActor(state, persona);
  const person = id => {
    const employee = state.employees.find(row => row.id === id);
    return { id: id === actor.id ? 'me' : id, employee_id: id, name: `${employee.first_name} ${employee.last_name}`, initials: `${employee.first_name[0]}${employee.last_name[0]}` };
  };
  return {
    taskPeople: [actor.employee, ...state.employees.filter(row => row.manager_id === actor.id && actor.can('task.assign_team'))].map(row => person(row.id)),
    notifications: selectDemo(state, persona, 'notifications'),
    tasks: selectDemo(state, persona, 'tasks').reverse().map(row => ({ ...row,
      status: row.status.toUpperCase(), priority: row.priority === 'critical' ? 'URGENT' : row.priority.toUpperCase(),
      issueType: row.issue_type, assignee: person(row.assignee_id), assigner: person(row.creator_id), reporter: person(row.reporter_id),
      dueDate: `${row.due_date}T00:00:00.000Z`, createdDate: row.created_at, attachments: [], linkedIssues: [],
    })),
    leaveRequests: selectDemo(state, persona, 'leave_requests').map(row => ({ ...row,
      leaveType: state.leave_types.find(type => type.id === row.leave_type_id).name,
      dateFrom: row.start_date, dateTo: row.end_date, recipients: [person(row.approver_id)], attachments: [],
    })),
  };
}

export function legacyDemoTaskCommand(state, persona, task) {
  const actor = demoActor(state, persona);
  requireDemo(!task.attachments?.length && !task.linkedIssues?.length, 'validation', 'Attachments and linked issues are unavailable in this demo form. Remove them and retry; no file was uploaded.');
  requireDemo(!task.reporter || ['me', actor.id].includes(task.reporter.id), 'validation', 'Demo tasks use your fictional persona as reporter. Choose yourself and retry.');
  requireDemo(!task.assigner || ['me', actor.id].includes(task.assigner.id), 'validation', 'Demo tasks use your fictional persona as creator.');
  const assignee_id = task.assignee?.id === 'me' ? actor.id : task.assignee?.id;
  return { type: 'task.create', payload: { title: task.title, description: task.description,
    assignee_id, priority: task.priority === 'URGENT' ? 'critical' : task.priority?.toLowerCase(),
    due_date: task.dueDate?.slice(0, 10), labels: task.labels, issue_type: task.issueType } };
}

export function legacyDemoLeaveCommand(state, request) {
  requireDemo(!request.attachments?.length, 'validation', 'Attachments are unavailable in this demo form. Remove them and retry; no file was uploaded.');
  requireDemo(!request.recipients?.length, 'validation', 'Demo leave routes automatically to your manager or designated fallback. Remove manually selected recipients and retry.');
  return { type: 'leave.submit', payload: { leave_type_id: state.leave_types.find(type => type.name === request.leaveType)?.id,
    start_date: request.dateFrom, end_date: request.dateTo, reason: request.reason, message: request.message } };
}
