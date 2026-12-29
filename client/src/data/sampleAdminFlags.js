// Fictional rollout records. These audiences describe the examples and do not grant access.
export const sampleAdminFlagGroups = [
  {
    id: 'support',
    title: 'Support',
    flags: [
      {
        id: 'support.ticket_sla_badges',
        name: 'Ticket SLA badges',
        description: 'Shows time-to-breach labels beside open tickets in Queue Inbox.',
        enabled: true,
        audience: 'IT queue',
        scope: 'Support agents assigned to the IT queue.',
        proposal: {
          title: 'Expand to Facilities',
          enabled: true,
          audience: 'IT and Facilities queues',
          date: '2026-12-22',
          dateLabel: '22 Dec 2026',
          impact: 'Time-to-breach labels would also appear on Facilities tickets for agents assigned to that queue.',
        },
        history: [
          { title: 'Enabled for the IT queue', date: '2026-12-15T09:00:00+08:00', dateLabel: '15 Dec 2026', time: '9:00 AM PHT', detail: 'Started with one queue to check label clarity during triage.' },
          { title: 'Added to the catalog', date: '2026-12-11T13:00:00+08:00', dateLabel: '11 Dec 2026', time: '1:00 PM PHT', detail: 'Recorded as off before the queue pilot.' },
        ],
      },
      {
        id: 'support.ticket_response_snippets',
        name: 'Ticket response snippets',
        description: 'Surfaces suggested reply snippets in the ticket workspace.',
        enabled: true,
        audience: 'All support queues',
        scope: 'Support agents viewing tickets in queues they already have access to.',
        history: [
          { title: 'Expanded to all support queues', date: '2026-12-10T10:00:00+08:00', dateLabel: '10 Dec 2026', time: '10:00 AM PHT', detail: 'Made the reply suggestions visible across assigned queues.' },
          { title: 'Enabled for the IT queue', date: '2026-12-07T09:00:00+08:00', dateLabel: '7 Dec 2026', time: '9:00 AM PHT', detail: 'Started with the IT queue.' },
        ],
      },
    ],
  },
  {
    id: 'manager',
    title: 'Manager',
    flags: [
      {
        id: 'manager.calendar_coverage_summary',
        name: 'Calendar coverage summary',
        description: 'Adds a daily approved-leave count to Team Calendar.',
        enabled: false,
        audience: 'No active audience',
        scope: 'The proposed summary covers direct reports already visible in Team Calendar.',
        proposal: {
          title: 'Enable for Engineering managers',
          enabled: true,
          audience: 'Engineering department managers',
          date: '2026-12-21',
          dateLabel: '21 Dec 2026',
          impact: 'Engineering managers would see approved-leave counts for their direct reports alongside the existing calendar entries.',
        },
        history: [
          { title: 'Added to the catalog', date: '2026-12-16T11:15:00+08:00', dateLabel: '16 Dec 2026', time: '11:15 AM PHT', detail: 'Recorded as off pending a review with Engineering managers.' },
        ],
      },
    ],
  },
  {
    id: 'hr',
    title: 'HR',
    flags: [
      {
        id: 'hr.record_stage_labels',
        name: 'Employee record stage labels',
        description: 'Shows the current lifecycle stage on an employee record.',
        enabled: true,
        audience: 'HR administrators',
        scope: 'HR administrators viewing employee records within their existing scope.',
        history: [
          { title: 'Enabled for HR administrators', date: '2026-12-14T10:30:00+08:00', dateLabel: '14 Dec 2026', time: '10:30 AM PHT', detail: 'Made the lifecycle stage visible in the employee record summary.' },
        ],
      },
    ],
  },
  {
    id: 'employee',
    title: 'Employee',
    flags: [
      {
        id: 'employee.leave_balance_reminder',
        name: 'Leave balance reminder',
        description: 'Shows a balance reminder above the Leave request form.',
        enabled: true,
        audience: 'Operations department',
        scope: 'Employees in Operations with access to their own Time management and Leave views.',
        proposal: {
          title: 'Pause the Operations pilot',
          enabled: false,
          audience: 'No active audience',
          date: '2026-12-23',
          dateLabel: '23 Dec 2026',
          impact: 'The reminder would be hidden from the Leave request form while the wording is reviewed.',
        },
        history: [
          { title: 'Enabled for Operations', date: '2026-12-09T09:15:00+08:00', dateLabel: '9 Dec 2026', time: '9:15 AM PHT', detail: 'Started a pilot for the Operations department.' },
        ],
      },
    ],
  },
];
