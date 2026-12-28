import { sampleMyProfile, samplePeople } from './samplePeople.js';

const manager = samplePeople.find(person => person.id === sampleMyProfile.managerId);
const workplaceCoordinator = samplePeople.find(person => person.id === 'sample-person-elliot-reed');

export const sampleTaskSnapshot = {
  dateTime: '2026-12-18T14:30:00+08:00',
  label: '18 December 2026, 2:30 PM PHT',
};

export const taskStatusTransitions = {
  'Not started': ['In progress'],
  'In progress': ['Blocked', 'Complete'],
  Blocked: [],
  Complete: [],
};

export const sampleTaskLists = {
  assigned: [
    {
      id: 'TSK-1148',
      title: 'Submit weekly activity summary',
      description: 'Summarize completed work, open items and next steps for the weekly team handover.',
      assignee: sampleMyProfile,
      creator: manager,
      priority: 'High',
      status: 'In progress',
      deadlineStatus: 'Due today',
      due: { date: '2026-12-18', dateTime: '2026-12-18T16:00:00+08:00', short: '18 Dec', label: 'Friday, 18 December 2026', time: '4:00 PM PHT' },
      labels: ['Weekly handover', 'People Operations'],
      attachments: ['weekly-handover-template.docx'],
      activity: [
        {
          id: 'TSK-1148-status', type: 'status', actor: sampleMyProfile,
          dateTime: '2026-12-18T09:15:00+08:00', dateLabel: '18 Dec 2026, 9:15 AM PHT',
          from: 'Not started', to: 'In progress',
        },
        {
          id: 'TSK-1148-comment', type: 'comment', actor: manager,
          dateTime: '2026-12-17T16:20:00+08:00', dateLabel: '17 Dec 2026, 4:20 PM PHT',
          mentions: [sampleMyProfile], text: 'Please include anything that needs a follow-up next week.',
        },
      ],
    },
    {
      id: 'TSK-1151',
      title: 'Review January coverage plan',
      description: 'Read the coverage plan and note shifts that need clarification before the team review.',
      assignee: sampleMyProfile,
      creator: manager,
      priority: 'Medium',
      status: 'Not started',
      due: { date: '2026-12-21', dateTime: '2026-12-21T12:00:00+08:00', short: '21 Dec', label: 'Monday, 21 December 2026', time: '12:00 PM PHT' },
      labels: ['Coverage planning'],
      attachments: ['january-coverage-plan.xlsx'],
      activity: [
        {
          id: 'TSK-1151-comment', type: 'comment', actor: manager,
          dateTime: '2026-12-18T11:10:00+08:00', dateLabel: '18 Dec 2026, 11:10 AM PHT',
          mentions: [sampleMyProfile], text: 'Please flag any shifts with an unconfirmed backup.',
        },
        {
          id: 'TSK-1151-status', type: 'status', actor: manager,
          dateTime: '2026-12-18T11:00:00+08:00', dateLabel: '18 Dec 2026, 11:00 AM PHT',
          to: 'Not started',
        },
      ],
    },
  ],
  raised: [
    {
      id: 'TSK-1145',
      title: 'Confirm January onboarding coverage',
      description: 'Confirm who will cover the first-day orientation and the office walkthrough for the January intake.',
      assignee: manager,
      creator: sampleMyProfile,
      priority: 'Critical',
      status: 'Blocked',
      deadlineStatus: 'Overdue',
      due: { dateTime: '2026-12-17T16:00:00+08:00', label: 'Thursday, 17 December 2026', time: '4:00 PM PHT' },
      labels: ['Onboarding', 'Coverage planning'],
      blockerReason: 'Workplace Experience still needs to confirm who can lead the office walkthrough.',
      activity: [
        {
          id: 'TSK-1145-status', type: 'status', actor: manager,
          dateTime: '2026-12-17T14:40:00+08:00', dateLabel: '17 Dec 2026, 2:40 PM PHT',
          from: 'In progress', to: 'Blocked',
        },
        {
          id: 'TSK-1145-comment', type: 'comment', actor: sampleMyProfile,
          dateTime: '2026-12-17T14:25:00+08:00', dateLabel: '17 Dec 2026, 2:25 PM PHT',
          mentions: [manager], text: 'The orientation lead is confirmed. We still need a walkthrough lead.',
        },
      ],
    },
    {
      id: 'TSK-1139',
      title: 'Refresh the orientation checklist',
      description: 'Update the checklist with the meeting room, visitor sign-in instructions and welcome session agenda.',
      assignee: workplaceCoordinator,
      creator: sampleMyProfile,
      priority: 'Low',
      status: 'Complete',
      due: { dateTime: '2026-12-15T12:00:00+08:00', label: 'Tuesday, 15 December 2026', time: '12:00 PM PHT' },
      labels: ['Onboarding'],
      attachments: ['orientation-checklist.pdf'],
      resolutionNote: 'The updated checklist is ready for the January intake and is attached below.',
      activity: [
        {
          id: 'TSK-1139-status', type: 'status', actor: workplaceCoordinator,
          dateTime: '2026-12-15T11:30:00+08:00', dateLabel: '15 Dec 2026, 11:30 AM PHT',
          from: 'In progress', to: 'Complete',
        },
        {
          id: 'TSK-1139-comment', type: 'comment', actor: workplaceCoordinator,
          dateTime: '2026-12-15T11:20:00+08:00', dateLabel: '15 Dec 2026, 11:20 AM PHT',
          mentions: [sampleMyProfile], text: 'The room and visitor sign-in instructions are ready for review.',
        },
      ],
    },
  ],
};

export const sampleTaskCreation = {
  title: 'Prepare the January orientation handover',
  description: 'Gather the agenda, room details and discussion notes for the orientation handover.',
  assignee: sampleMyProfile.name,
  priority: 'Medium',
  due: '22 December 2026, 4:00 PM PHT',
  labels: 'Onboarding, Weekly handover',
  attachments: ['orientation-handover-outline.docx'],
};

// Curated fictional summaries prepared for shared viewing.
export const sampleTaskReferences = [
  {
    id: 'TSK-1117',
    title: 'Prepare the weekly handover summary',
    assignee: workplaceCoordinator.name,
    status: 'Resolved',
    date: '2026-12-11',
    dateLabel: '11 Dec 2026',
    summary: 'The next shift needed a consistent way to see which tasks were complete and which still needed an owner.',
    outcome: 'The handover separated completed work, open items with owners, and next steps with due dates.',
  },
  {
    id: 'TSK-1094',
    title: 'Confirm backup coverage for the December schedule',
    assignee: manager.name,
    status: 'Resolved',
    date: '2026-12-04',
    dateLabel: '4 Dec 2026',
    summary: 'The coverage plan listed primary shift owners, but two shifts still needed a confirmed backup.',
    outcome: 'Each shift owner confirmed their backup. Unconfirmed shifts stayed flagged in the plan until an owner replied.',
  },
  {
    id: 'TSK-1071',
    title: 'Update the new-hire orientation checklist',
    assignee: workplaceCoordinator.name,
    status: 'Archived',
    date: '2026-11-27',
    dateLabel: '27 Nov 2026',
    summary: 'The orientation checklist needed to cover the room setup, visitor sign-in and office walkthrough.',
    outcome: 'The checklist was split into before-arrival and first-day steps, with a named owner for each handoff.',
  },
  {
    id: 'TSK-1042',
    title: 'Assign leads for the November onboarding walkthrough',
    assignee: manager.name,
    status: 'Archived',
    date: '2026-11-13',
    dateLabel: '13 Nov 2026',
    summary: 'The orientation lead and the office walkthrough lead needed separate coverage for the November intake.',
    outcome: 'Each session had a primary and backup lead. The intake coordinator confirmed both before sharing the schedule.',
  },
];

// Employee Dashboard uses the same examples with a compact deadline display.
export const sampleAssignedTasks = sampleTaskLists.assigned.map(task => ({
  id: task.id,
  title: task.title,
  date: task.due.date,
  dateLabel: task.due.short,
  summary: task.due.time,
  status: task.deadlineStatus ?? task.status,
  tone: task.deadlineStatus === 'Due today' ? 'attention' : 'neutral',
  fields: [
    ['Due', `${task.due.label} at ${task.due.time}`],
    ['Priority', task.priority],
    ['Progress', task.status],
    ['Description', task.description],
  ],
}));
