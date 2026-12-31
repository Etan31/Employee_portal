import { samplePeople, samplePendingHire as mateo, sampleSupportAgent as sam } from './samplePeople.js';

// A single fictional snapshot for the dashboard and its tools. Role names and
// suggested actions describe these examples only. They never grant access.
export const asOf = '18 Dec 2026 · 10:00 AM PHT';
export const accountSummary = { total: 10, active: 6, pending: 2, suspended: 1, deactivated: 1 };
export const roleDistribution = [
  { role: 'Employee', count: 6 },
  { role: 'Manager', count: 3 },
  { role: 'HR Administrator', count: 1 },
  { role: 'Support Agent', count: 1 },
  { role: 'System Administrator', count: 1 },
];

function directoryIdentity(id) {
  const { name, initials, employeeNumber, email } = samplePeople.find(person => person.id === id);
  return { name, initials, employeeNumber, email };
}

const tess = { name: 'Tess Navarro', initials: 'TN', employeeNumber: 'NX-1012', email: 'tess.navarro@example.com' };
const ren = { name: 'Ren Flores', initials: 'RF', employeeNumber: 'NX-1107', email: 'ren.flores@example.com' };
const iris = { name: 'Iris Ong', initials: 'IO', employeeNumber: 'NX-1056', email: 'iris.ong@example.com' };
const kai = { name: 'Kai Diaz', initials: 'KD', employeeNumber: 'NX-1048', email: 'kai.diaz@example.com' };
const maya = directoryIdentity('sample-person-maya-chen');
const jordan = directoryIdentity('sample-person-jordan-vale');
const amir = directoryIdentity('sample-person-amir-patel');
const noah = directoryIdentity('sample-person-noah-brooks');

const mateoRequest = { label: 'Invitation requested', time: '18 Dec 2026 · 9:42 AM PHT' };
const renRequest = { label: 'Invitation requested', time: '17 Dec 2026 · 4:15 PM PHT' };
const renDelivery = { label: 'Invitation sent', time: '18 Dec 2026 · 8:50 AM PHT' };

function accepted(id, person, roles, time) {
  return {
    id, ...person, status: 'Active', invitation: 'Accepted', invitationRole: 'employee', roles,
    actions: ['suspend', 'deactivate'], history: [{ label: 'Invitation accepted', time }],
  };
}

export const accounts = [
  {
    id: 'AC-1109', ...mateo, status: 'Pending', invitation: 'Requested', invitationRole: 'employee', roles: [], actions: ['invite'],
    history: [mateoRequest],
  },
  {
    id: 'AC-1107', ...ren, status: 'Pending', invitation: 'Sent', invitationRole: 'manager', roles: [], actions: ['resend'],
    history: [renDelivery, renRequest],
  },
  accepted('AC-1042', maya, ['Employee', 'HR Administrator'], '17 Apr 2023 · 9:15 AM PHT'),
  accepted('AC-1021', jordan, ['Employee', 'Manager'], '6 Sep 2021 · 10:30 AM PHT'),
  accepted('AC-1018', amir, ['Employee', 'Manager'], '8 Mar 2021 · 8:45 AM PHT'),
  accepted('AC-1051', sam, ['Employee', 'Support Agent'], '22 May 2023 · 9:30 AM PHT'),
  { ...accepted('AC-1012', tess, ['Employee', 'System Administrator'], '1 Feb 2021 · 9:40 AM PHT'), actions: [] },
  accepted('AC-1036', noah, ['Employee', 'Manager'], '10 Jan 2022 · 8:30 AM PHT'),
  {
    id: 'AC-1056', ...iris, status: 'Suspended', invitation: 'Accepted', invitationRole: 'employee', roles: [], actions: ['restore', 'deactivate'],
    history: [{ label: 'Invitation accepted', time: '19 Jun 2023 · 9:20 AM PHT' }],
  },
  {
    id: 'AC-1048', ...kai, status: 'Deactivated', invitation: 'Accepted', invitationRole: 'employee', roles: [], actions: [],
    history: [{ label: 'Invitation accepted', time: '8 May 2023 · 8:50 AM PHT' }],
  },
];

export const auditEvents = [
  {
    id: 'EV-2418', category: 'Staff', actor: maya.name, action: mateoRequest.label, target: mateo.name,
    targetId: mateo.employeeNumber, time: mateoRequest.time, dateTime: '2026-12-18T09:42:00+08:00',
    field: 'Invitation', before: 'Not requested', after: 'Requested', reason: 'Prepare access ahead of the January start date.',
  },
  {
    id: 'EV-2417', category: 'Access', actor: tess.name, action: 'Access suspended', target: iris.name,
    targetId: iris.employeeNumber, time: '18 Dec 2026 · 9:10 AM PHT', dateTime: '2026-12-18T09:10:00+08:00',
    field: 'Account access', before: 'Active', after: 'Suspended', reason: 'Pause sign-in during a device replacement.',
  },
  {
    id: 'EV-2416', category: 'Access', actor: tess.name, action: renDelivery.label, target: ren.name,
    targetId: ren.employeeNumber, time: renDelivery.time, dateTime: '2026-12-18T08:50:00+08:00',
    field: 'Invitation', before: 'Requested', after: 'Sent', reason: 'Deliver the approved onboarding invitation.',
  },
  {
    id: 'EV-2415', category: 'Access', actor: tess.name, action: 'Manager role assigned', target: noah.name,
    targetId: noah.employeeNumber, time: '17 Dec 2026 · 5:05 PM PHT', dateTime: '2026-12-17T17:05:00+08:00',
    field: 'Role membership', before: 'Employee', after: 'Employee, Manager', reason: 'Enable team reviews for Workplace Experience.',
  },
  {
    id: 'EV-2414', category: 'Staff', actor: maya.name, action: renRequest.label, target: ren.name,
    targetId: ren.employeeNumber, time: renRequest.time, dateTime: '2026-12-17T16:15:00+08:00',
    field: 'Invitation', before: 'Not requested', after: 'Requested', reason: 'Work details confirmed for onboarding.',
  },
  {
    id: 'EV-2413', category: 'Access', actor: tess.name, action: 'Account deactivated', target: kai.name,
    targetId: kai.employeeNumber, time: '16 Dec 2026 · 4:30 PM PHT', dateTime: '2026-12-16T16:30:00+08:00',
    field: 'Account access', before: 'Suspended', after: 'Deactivated', reason: 'Close access following the final handover.',
  },
];

export const services = [
  { id: 'portal', name: 'Employee portal', status: 'Healthy', availability: 99.98 },
  { id: 'identity', name: 'Sign-in', status: 'Healthy', availability: 100 },
  { id: 'notifications', name: 'Notifications', status: 'Degraded', availability: 98.7 },
  { id: 'reports', name: 'Report generation', status: 'Unavailable', availability: null },
];

export const attendanceImport = {
  id: 'SYNC-2814', status: 'Failed', dateTime: '2026-12-18T09:30:00+08:00',
  time: '18 Dec 2026 · 9:30 AM PHT',
  description: 'The Daymark file was missing its office identifier. No punches were applied.',
};
