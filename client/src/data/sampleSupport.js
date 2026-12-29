import { LAPTOP_SUPPORT_REQUEST, TRAINING_FOLDER_REQUEST } from './sampleHelpdesk.js';
import { sampleSupportAgent } from './samplePeople.js';

// One fixed snapshot for the inbox, assignments, escalations and reporting previews.
export const scope = 'IT and Facilities';
export const asOf = 'May 15, 2026 · 10:00 AM PHT';
export const agentName = sampleSupportAgent.name;
export const summary = {
  open: 8, unassigned: 4, urgent: 1, assigned: 3, atRisk: 2, breached: 1, flagged: 3, unknown: 1,
};

const vpnAccess = {
  id: 'TKT-2001', subject: 'VPN access request', requester: 'Ava Reyes',
  category: 'Access Request', queue: 'IT', priority: 'high', status: 'Open',
  assignee: 'Unassigned', sla: 'On track', deadline: 'May 15, 2026 · 2:00 PM PHT',
  createdLabel: 'May 15, 2026', updatedLabel: 'May 15, 2026',
  description: 'I’m visiting a client this afternoon and need to open our shared drive. The VPN app is installed, but my work account isn’t listed.',
  publicMessages: [],
};

const laptop = {
  ...LAPTOP_SUPPORT_REQUEST,
  assignee: agentName, sla: 'At risk', deadline: 'May 15, 2026 · 11:00 AM PHT',
};

export const outage = {
  id: 'TKT-1991', subject: 'VPN outage', requester: 'Isabel Tan',
  category: 'IT Support', queue: 'IT', priority: 'high', status: 'Escalated',
  assignee: agentName, sla: 'Breached', deadline: 'May 15, 2026 · 9:00 AM PHT',
  createdLabel: 'May 12, 2026', updatedLabel: 'May 15, 2026',
  description: 'Our remote team can sign in, but the VPN disconnects before the shared drive opens. We have the same problem on two networks.',
  publicMessages: [{
    id: 'TKT-1991-01', speaker: agentName, role: 'Support',
    dateTime: '2026-05-15T09:12:00+08:00', timeLabel: 'May 15, 2026 · 9:12 AM PHT',
    body: 'We reproduced the disconnect and sent the connection details to the network team. I’ll share their update here.',
  }],
};

const room = {
  id: 'TKT-2004', subject: 'Training room projector won’t start', requester: 'Amira Cruz',
  category: 'Facilities', queue: 'Facilities', priority: 'high', status: 'In Progress',
  assignee: 'Jo Kim', sla: 'At risk', deadline: 'May 15, 2026 · 10:30 AM PHT',
  createdLabel: 'May 15, 2026', updatedLabel: 'May 15, 2026',
  description: 'The projector in the Bay training room won’t turn on from the wall panel. We have a workshop here at 11 AM.',
  publicMessages: [{
    id: 'TKT-2004-01', speaker: 'Jo Kim', role: 'Support',
    dateTime: '2026-05-15T09:45:00+08:00', timeLabel: 'May 15, 2026 · 9:45 AM PHT',
    body: 'I’m bringing a portable display to the Bay room so you can set up while we check the projector.',
  }],
};

const folder = {
  ...TRAINING_FOLDER_REQUEST,
  queue: 'IT', assignee: 'Unassigned', sla: 'Unknown', deadline: null,
};

const printer = {
  id: 'TKT-1998', subject: 'Printer setup', requester: 'Noah Lim',
  category: 'Facilities', queue: 'Facilities', priority: 'normal', status: 'Waiting',
  assignee: agentName, sla: 'On track', deadline: 'May 17, 2026 · 10:00 AM PHT',
  createdLabel: 'May 13, 2026', updatedLabel: 'May 14, 2026',
  description: 'I moved to the east wing and the shared printer near the lifts isn’t on my device list.',
  publicMessages: [{
    id: 'TKT-1998-01', speaker: agentName, role: 'Support',
    dateTime: '2026-05-14T11:30:00+08:00', timeLabel: 'May 14, 2026 · 11:30 AM PHT',
    body: 'Could you confirm the room number on the sign by the printer? There are two printers on that floor.',
  }],
};

const email = {
  id: 'TKT-2003', subject: 'Email MFA reset', requester: 'Mia Santos',
  category: 'IT Support', queue: 'IT', priority: 'normal', status: 'Open',
  assignee: 'Unassigned', sla: 'On track', deadline: 'May 16, 2026 · 10:00 AM PHT',
  createdLabel: 'May 14, 2026', updatedLabel: 'May 14, 2026',
  description: 'I changed phones and can’t confirm email sign-in on my new device. Where can I request help with verification?',
  publicMessages: [],
};

const desk = {
  id: 'TKT-2005', subject: 'Standing desk controls stuck', requester: 'Alex Chua',
  category: 'Facilities', queue: 'Facilities', priority: 'normal', status: 'Open',
  assignee: 'Unassigned', sla: 'On track', deadline: 'May 18, 2026 · 9:00 AM PHT',
  createdLabel: 'May 15, 2026', updatedLabel: 'May 15, 2026',
  description: 'The height controls on desk 14 in the west wing have stopped responding. Can someone take a look?',
  publicMessages: [],
};

export const queueTickets = [vpnAccess, laptop, outage, room, folder, printer, email, desk];
export const assignedTickets = [laptop, outage, printer];
export const flaggedTickets = [outage, room, laptop];
export const unknownTickets = [folder];

// Open counts are point-in-time. Attainment covers resolved tickets with a recorded SLA only.
export const reportPeriod = 'May 11–15, 2026';
export const report = {
  received: 38, resolved: 36, startingBacklog: 6, responseMinutes: 84,
  met: 32, measured: 35, unmeasured: 1, attainment: '91.4%',
};
export const queues = [
  { name: 'IT', open: 5, assigned: 2, unassigned: 3, urgent: 1, breached: 1, received: 26, resolved: 24,
    responseMinutes: 72, met: 21, measured: 23, unmeasured: 1 },
  { name: 'Facilities', open: 3, assigned: 2, unassigned: 1, urgent: 0, breached: 0, received: 12, resolved: 12,
    responseMinutes: 108, met: 11, measured: 12, unmeasured: 0 },
];
export const trend = [
  { day: 'Mon', date: 'May 11', received: 8, resolved: 6, responseMinutes: 95 },
  { day: 'Tue', date: 'May 12', received: 7, resolved: 8, responseMinutes: 90 },
  { day: 'Wed', date: 'May 13', received: 10, resolved: 9, responseMinutes: 86 },
  { day: 'Thu', date: 'May 14', received: 9, resolved: 10, responseMinutes: 78 },
  { day: 'Fri', date: 'May 15', received: 4, resolved: 3, responseMinutes: 60 },
];
