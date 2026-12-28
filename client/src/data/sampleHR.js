import { samplePeople } from './samplePeople.js';
import { sampleDepartments } from './sampleOrganization.js';
import { exceptions, reportPeriod, team } from './sampleManager.js';
import { sampleLeaveBalance } from './sampleLeave.js';

// The HR roster includes the directory and the rest of Jordan's direct reports.
// Only work details belong here. These are not account or policy-audience totals.
export const asOf = '18 December 2026';
const jordan = samplePeople.find(person => person.id === 'sample-person-jordan-vale');
const byTeamId = new Map(team.map(person => [person.id, person]));
function workRecord({ id, name, initials, title, location }, employeeNumber, startDate, startDateLabel) {
  return {
    id, name, initials, title, location, employeeNumber, startDate, startDateLabel,
    department: jordan.department, team: jordan.team, managerId: jordan.id,
    managerName: jordan.name, employmentStatus: 'Active',
  };
}

export const workforce = [
  ...samplePeople,
  workRecord(byTeamId.get('sample-person-ava-reyes'), 'NX-1045', '2023-05-08', '8 May 2023'),
  workRecord(byTeamId.get('sample-person-liam-cruz'), 'NX-1046', '2023-06-12', '12 June 2023'),
  workRecord(byTeamId.get('sample-person-ina-del-rosario'), 'NX-1063', '2024-01-15', '15 January 2024'),
  workRecord(byTeamId.get('sample-person-sam-lim'), 'NX-1097', '2025-02-10', '10 February 2025'),
  { ...workRecord(byTeamId.get('sample-person-nia-garcia'), 'NX-1105', '2026-12-14', '14 December 2026'), email: 'nia.garcia@example.com' },
];
export const workRecordsById = new Map(workforce.map(person => [person.id, person]));
export const activeHeadcount = 11;
export const departments = [
  { name: sampleDepartments.people.name, count: 7 },
  { name: sampleDepartments.engineering.name, count: 2 },
  { name: sampleDepartments.operations.name, count: 2 },
];

// Cases in progress, separate from active headcount.
export const lifecycleStages = [
  { label: 'Preboarding', count: 2 },
  { label: 'Onboarding', count: 1 },
  { label: 'Offboarding', count: 1 },
];

const elliot = workRecordsById.get('sample-person-elliot-reed');
const missingPunch = exceptions.find(exception => exception.id === 'EX-1046');
export const attendanceSummary = {
  date: missingPunch.date, businessDate: missingPunch.day, total: activeHeadcount, complete: 9,
  exceptions: [
    { id: missingPunch.memberId, name: missingPunch.name, issue: missingPunch.issue },
    { id: elliot.id, name: elliot.name, issue: 'Absent' },
  ],
};

export const requestStatusTones = { New: 'positive', 'In review': 'warning', Closed: 'neutral' };
export const requestSummary = {
  open: 3, closed: 1, total: 4,
  cases: [
    { id: 'HR-1218', subject: 'Employment certificate', status: 'New' },
    { id: 'HR-1217', subject: 'Holiday schedule clarification', status: 'In review' },
    { id: 'HR-1216', subject: 'Leave balance explanation', status: 'In review' },
  ],
};

// Approved hours used across the roster, distinct from an individual's available balance.
export const leavePeriod = reportPeriod;
export const leaveTotal = 32;
const [annual, sick, personal] = sampleLeaveBalance.types;
export const leaveDistribution = [
  { label: annual.label, hours: 16 },
  { label: sick.label, hours: 8 },
  { label: personal.label, hours: 8 },
];
export const leaveTrend = [
  { date: 'Mon 14', hours: 0 }, { date: 'Tue 15', hours: 8 },
  { date: 'Wed 16', hours: 0 }, { date: 'Thu 17', hours: 8 }, { date: 'Fri 18', hours: 16 },
];
