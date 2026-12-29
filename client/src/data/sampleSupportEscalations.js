import { outage } from './sampleSupport.js';

const publicUpdate = outage.publicMessages[0];

export const escalationTimeline = [
  {
    title: 'Escalation recorded',
    time: publicUpdate.timeLabel,
    dateTime: publicUpdate.dateTime,
    description: 'Connection details were shared with the network team.',
    tone: 'escalated',
  },
  {
    title: 'SLA deadline breached',
    time: outage.deadline,
    dateTime: '2026-05-15T09:00:00+08:00',
    description: 'The ticket remained open when its SLA deadline passed.',
    tone: 'breached',
  },
  {
    title: 'Ticket opened',
    time: outage.createdLabel,
    dateTime: '2026-05-12',
    description: 'A remote team reported repeated VPN disconnects.',
    tone: 'opened',
  },
];

export const timelineTicket = outage;
