import { sampleMyProfile } from './samplePeople.js';
import { sampleTaskLists, sampleTaskSnapshot } from './sampleTasks.js';
import { sampleAttendanceWeek, sampleAttendanceCorrectionHistory } from './sampleAttendance.js';
import { sampleLeaveRequests, sampleLeaveHistory } from './sampleLeave.js';

// One fixed Manager snapshot. Neither the account nor the device clock sets its scope.
export const snapshot = sampleTaskSnapshot.label;
export const reportPeriod = sampleAttendanceWeek.period;
export const coverage = { total: 6, onShift: 4, onLeave: 1, away: 1 };
export const attendanceTrend = [
  { day: 'Mon', value: 6 }, { day: 'Tue', value: 6 }, { day: 'Wed', value: 6 },
  { day: 'Thu', value: 5 }, { day: 'Fri', value: 4 },
];

const shift = sampleAttendanceWeek.shift.schedule;
const maya = {
  id: sampleMyProfile.id, name: sampleMyProfile.name, initials: sampleMyProfile.initials,
  title: sampleMyProfile.title, location: sampleMyProfile.location, shift,
  status: sampleAttendanceWeek.shift.status, openTasks: 2,
};
const ava = {
  id: 'sample-person-ava-reyes', name: 'Ava Reyes', initials: 'AR',
  title: 'Recruiting Coordinator', location: 'Manila office', shift, status: 'On shift', openTasks: 3,
};
const liam = {
  id: 'sample-person-liam-cruz', name: 'Liam Cruz', initials: 'LC',
  title: 'Onboarding Specialist', location: 'Cebu office', shift, status: 'Away', openTasks: 1,
};
const ina = {
  id: 'sample-person-ina-del-rosario', name: 'Ina Marielle Villanueva del Rosario', initials: 'IR',
  title: 'Benefits Coordinator', location: 'Manila office', shift, status: 'On leave', openTasks: 0,
};
const sam = {
  id: 'sample-person-sam-lim', name: 'Sam Lim', initials: 'SL',
  title: 'Learning Coordinator', location: null, shift, status: 'On shift', openTasks: 1,
};
const nia = {
  id: 'sample-person-nia-garcia', name: 'Nia Garcia', initials: 'NG',
  title: 'People Operations Analyst', location: 'Manila office', shift, status: 'On shift', openTasks: 1,
};
export const team = [maya, ava, liam, ina, sam, nia];

const [annual] = sampleLeaveRequests;
const [declined] = sampleLeaveHistory;
export const pendingLeave = [
  { id: annual.id, name: maya.name, type: annual.title, dates: annual.fullDateLabel,
    hours: 8, status: annual.status, reason: 'Family gathering.' },
  { id: 'LV-1029', name: sam.name, type: 'Personal leave', dates: '28 December 2026',
    hours: 4, status: 'Awaiting approval', reason: 'Afternoon appointment.' },
];

// Only approved dates are used in calendar lanes. Reasons stay in the review.
export const approvedLeave = [
  { id: 'LV-1024', memberId: ina.id, name: ina.name, type: 'Annual leave', dates: '17–18 December 2026',
    start: '2026-12-17', end: '2026-12-18', hours: 16, status: 'Approved' },
  { id: 'LV-1025', memberId: ava.id, name: ava.name, type: 'Annual leave', dates: '21–23 December 2026',
    start: '2026-12-21', end: '2026-12-23', hours: 24, status: 'Approved' },
  { id: 'LV-1026', memberId: nia.id, name: nia.name, type: 'Personal leave', dates: '22–23 December 2026',
    start: '2026-12-22', end: '2026-12-23', hours: 16, status: 'Approved' },
];
export function approvedLeaveOn(date) {
  return approvedLeave.filter(leave => leave.start <= date && date <= leave.end);
}

export const pastLeave = [
  { ...approvedLeave[0], reason: 'Family visit.' },
  { ...approvedLeave[1], reason: 'Year-end break.' },
  { ...approvedLeave[2], reason: 'Personal commitments.' },
  { id: declined.id, name: maya.name, type: declined.title, dates: declined.fullDateLabel,
    hours: 4, status: declined.status, reason: 'Personal appointment.' },
];

const [correction] = sampleAttendanceCorrectionHistory;
export const exceptions = [
  { id: 'EX-1042', memberId: maya.id, day: correction.day.date, name: maya.name,
    date: correction.dateLabel, issue: correction.day.status,
    clockIn: correction.day.clockIn, clockOut: correction.day.clockOut, correctionId: correction.id },
  { id: 'EX-1046', memberId: liam.id, day: '2026-12-16', name: liam.name,
    date: 'Wednesday, 16 December 2026', issue: 'Missing clock-out',
    clockIn: '9:00 AM', clockOut: null, correctionId: null },
];

// Display totals and axis limit for the same snapshot, independent of the page of rows.
export const workload = { open: 8, completed: 4, scaleMax: 3 };
export const teamTasks = [
  ...sampleTaskLists.assigned.map(({ id, title, assignee, priority, due, status, description }) => ({
    id, title, owner: assignee.name, proposedOwner: sam.name, priority,
    due: `${due.label}, ${due.time}`, status, description,
  })),
  { id: 'TSK-1152', title: 'Prepare candidate briefing', owner: ava.name, priority: 'High',
    due: '18 Dec 2026', status: 'In progress', proposedOwner: maya.name },
  { id: 'TSK-1153', title: 'Confirm interview panel', owner: ava.name, priority: 'Medium',
    due: '21 Dec 2026', status: 'Blocked', proposedOwner: nia.name },
  { id: 'TSK-1154', title: 'Update role descriptions', owner: ava.name, priority: 'Low',
    due: '22 Dec 2026', status: 'Not started', proposedOwner: sam.name },
  { id: 'TSK-1155', title: 'Check induction schedule', owner: liam.name, priority: 'Medium',
    due: '21 Dec 2026', status: 'In progress', proposedOwner: ava.name },
  { id: 'TSK-1156', title: 'Review training materials', owner: sam.name, priority: 'Medium',
    due: '22 Dec 2026', status: 'Not started', proposedOwner: nia.name },
  { id: 'TSK-1157', title: 'Draft staffing summary', owner: nia.name, priority: 'High',
    due: '18 Dec 2026', status: 'In progress', proposedOwner: maya.name },
  { id: 'TSK-1141', title: 'Publish interview schedule', owner: ava.name, priority: 'High',
    due: '14 Dec 2026', status: 'Complete' },
  { id: 'TSK-1142', title: 'Prepare onboarding kits', owner: liam.name, priority: 'Medium',
    due: '15 Dec 2026', status: 'Complete' },
  { id: 'TSK-1143', title: 'Update benefits guide', owner: ina.name, priority: 'Medium',
    due: '16 Dec 2026', status: 'Complete' },
  { id: 'TSK-1144', title: 'Confirm workshop dates', owner: sam.name, priority: 'Low',
    due: '17 Dec 2026', status: 'Complete' },
];
