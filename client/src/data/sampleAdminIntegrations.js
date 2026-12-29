import { attendanceImport } from './sampleAdmin.js';

// Fictional configuration and sync records for the administration snapshot.
export const sampleAdminIntegrations = [
  {
    id: 'daymark',
    name: 'Daymark Clocking',
    category: 'Attendance import',
    connected: true,
    description: 'Imports office clock punches for employee time records, manager exception review and HR attendance reporting.',
    scope: [
      ['Data in scope', 'Clock-in and clock-out timestamps'],
      ['Coverage', 'Manila and Cebu offices'],
      ['Data direction', 'Provider → Nexus'],
    ],
    fields: [
      { label: 'Office group', value: 'Manila and Cebu', hint: 'Determines which office punches are in scope.' },
      { label: 'Timestamp zone', value: 'Asia/Manila', hint: 'Used to interpret office punch times.' },
    ],
    steps: [
      ['Review office coverage', 'Check the office group and timestamp zone for the punch import.'],
      ['Confirm the data scope', 'The import includes paired and unpaired punches for the selected offices.'],
      ['Review the connection', 'Inspect the current connection state and the impact of disconnecting.'],
    ],
    history: [
      attendanceImport,
      {
        id: 'SYNC-2806', status: 'Completed', dateTime: '2026-12-18T08:30:00+08:00',
        time: '18 Dec 2026 · 8:30 AM PHT',
        description: 'Imported 42 punch records for Manila and Cebu offices.',
      },
      {
        id: 'SYNC-2790', status: 'Completed', dateTime: '2026-12-17T17:30:00+08:00',
        time: '17 Dec 2026 · 5:30 PM PHT',
        description: 'Imported 37 punch records for Manila and Cebu offices.',
      },
    ],
    impact: 'Disconnecting would stop future punch imports for Manila and Cebu. Attendance records already in Nexus would remain available.',
  },
  {
    id: 'relayfield',
    name: 'Relayfield Mail',
    category: 'Notification delivery',
    connected: true,
    description: 'Receives notification batches for employee ticket replies and support queue updates.',
    scope: [
      ['Data in scope', 'Helpdesk notification messages'],
      ['Coverage', 'Employee Helpdesk and Support queues'],
      ['Data direction', 'Nexus → Provider'],
    ],
    fields: [
      { label: 'Sender display name', value: 'Nexus Helpdesk', hint: 'Name shown on helpdesk email notifications.' },
      { label: 'Message group', value: 'Helpdesk updates', hint: 'Covers ticket replies and support queue updates.' },
    ],
    steps: [
      ['Review the sender name', 'Confirm the display name employees see on ticket notifications.'],
      ['Confirm the message scope', 'Check which ticket updates are included in the notification batch.'],
      ['Review the connection', 'Inspect the current connection state and the impact of disconnecting.'],
    ],
    history: [
      {
        id: 'SYNC-2810', status: 'Completed', dateTime: '2026-12-18T09:15:00+08:00',
        time: '18 Dec 2026 · 9:15 AM PHT',
        description: 'Passed 12 helpdesk notifications to the delivery queue.',
      },
      {
        id: 'SYNC-2796', status: 'Completed', dateTime: '2026-12-18T08:15:00+08:00',
        time: '18 Dec 2026 · 8:15 AM PHT',
        description: 'Passed 8 helpdesk notifications to the delivery queue.',
      },
    ],
    impact: 'Disconnecting would stop new ticket notifications from reaching the mail provider. Ticket replies in Nexus would remain available.',
  },
  {
    id: 'leafframe',
    name: 'Leafframe Calendar',
    category: 'Calendar publishing',
    connected: false,
    description: 'Publishes office holidays from the HR holiday calendar to a shared calendar for employees and managers.',
    scope: [
      ['Data in scope', 'Published office holidays'],
      ['Coverage', 'Philippines holiday calendar'],
      ['Data direction', 'Nexus → Provider'],
    ],
    fields: [
      { label: 'Calendar name', value: 'Nexus office holidays', hint: 'The shared calendar that would receive events.' },
      { label: 'Holiday calendar', value: 'Philippines', hint: 'Determines which published holidays would be included.' },
    ],
    steps: [
      ['Review the shared calendar', 'Confirm the destination name for the published events.'],
      ['Confirm which holidays to publish', 'Only published holidays for the Philippines are in scope.'],
      ['Review the connection', 'Inspect the proposed connection scope before calendar publishing begins.'],
    ],
    history: [],
    impact: 'Connecting would publish Philippines office holidays to the shared calendar. The source holiday records in Nexus would stay the same.',
  },
];
