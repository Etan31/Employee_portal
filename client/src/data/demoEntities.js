// These fixtures are fictional workflow examples, not production policy or holiday advice.
export const DEMO_DEPARTMENTS = [
  { id: 'demo-dept-operations', name: 'Operations' },
  { id: 'demo-dept-people', name: 'People' },
  { id: 'demo-dept-support', name: 'Support' },
  { id: 'demo-dept-technology', name: 'Technology' },
];

export function seedDemoEntities(employees) {
  const created_at = '2026-12-07T00:00:00.000Z';
  return {
    contracts_version: 1,
    sequence: 100,
    departments: structuredClone(DEMO_DEPARTMENTS),
    employee_private: employees.map(person => ({
      id: `demo-private-${person.id}`, employee_id: person.id,
      personal_email: `${person.id}@personal.invalid`, phone: '', address: '',
      emergency_name: 'Fictional emergency contact', emergency_relationship: 'Friend', emergency_phone: '',
    })),
    scopes: {
      hr: { department_ids: DEMO_DEPARTMENTS.map(row => row.id) },
      multi: { department_ids: ['demo-dept-operations', 'demo-dept-people'] },
    },
    queues: [{ id: 'demo-queue-support', name: 'Support', member_ids: ['demo-emp-004'], category_ids: ['it', 'hr', 'payroll', 'facilities', 'access'] }],
    leave_types: [
      { id: 'demo-leave-annual', name: 'Annual Leave', allow_negative: false },
      { id: 'demo-leave-sick', name: 'Sick Leave', allow_negative: false },
      { id: 'demo-leave-bereavement', name: 'Bereavement Leave', allow_negative: false },
      { id: 'demo-leave-maternity', name: 'Maternity Leave', allow_negative: false },
      { id: 'demo-leave-paternity', name: 'Paternity Leave', allow_negative: false },
      { id: 'demo-leave-unpaid', name: 'Leave without Pay', allow_negative: true },
    ],
    attendance_events: [{ id: 'demo-attendance-001', employee_id: 'demo-emp-001', kind: 'clock_in', occurred_at: '2026-12-04T00:00:00.000Z', timezone: 'Asia/Manila', supersedes_id: null },
      { id: 'demo-attendance-002', employee_id: 'demo-emp-001', kind: 'clock_out', occurred_at: '2026-12-04T08:00:00.000Z', timezone: 'Asia/Manila', supersedes_id: null }],
    attendance_corrections: [],
    leave_requests: [],
    leave_entries: employees.flatMap(person => [
      { id: `demo-ledger-annual-${person.id}`, employee_id: person.id, leave_type_id: 'demo-leave-annual', hours: 120, kind: 'opening', leave_request_id: null, reason: 'Fictional opening balance', created_at },
      { id: `demo-ledger-sick-${person.id}`, employee_id: person.id, leave_type_id: 'demo-leave-sick', hours: 80, kind: 'opening', leave_request_id: null, reason: 'Fictional opening balance', created_at },
    ]),
    holidays: [{ id: 'demo-holiday-001', name: 'Fictional company day', date: '2026-12-18', paid: true }],
    tickets: [{ id: 'demo-ticket-001', requester_id: 'demo-emp-001', queue_id: 'demo-queue-support', assignee_id: null, subject: 'Fictional laptop setup', description: 'Please help configure my demo workstation.', category_id: 'it', priority: 'normal', status: 'open', created_at, updated_at: created_at }],
    ticket_messages: [{ id: 'demo-message-001', ticket_id: 'demo-ticket-001', author_id: 'demo-emp-001', body: 'This is a fictional Support request.', visibility: 'public', created_at }],
    tasks: [{ id: 'demo-task-001', title: 'Review fictional operations checklist', description: 'Review the demo checklist with your manager.', creator_id: 'demo-emp-002', reporter_id: 'demo-emp-002', assignee_id: 'demo-emp-001', priority: 'medium', status: 'open', due_date: '2026-12-11', labels: ['Demo'], issue_type: 'Task', created_at }],
    policies: [{ id: 'demo-policy-001', title: 'Fictional workplace guide', version: 1, body: 'This fictional guide exists only to demonstrate policy acknowledgment.', audience_department_ids: [], effective_date: '2026-12-01', acknowledgement_required: true, status: 'published', created_at }],
    policy_acknowledgments: [],
    notifications: employees.map(person => ({ id: `demo-notification-${person.id}`, employee_id: person.id, type: 'system', title: 'Isolated demo session', message: 'Fictional changes remain in this tab session only.', is_read: false, entity_type: null, entity_id: null, created_at })),
    change_history: [],
  };
}
