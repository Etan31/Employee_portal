export const scope = null;
export const asOf = null;
export const agentName = null;
export const summary = {};
export const queueTickets = [];
export const assignedTickets = [];
export const flaggedTickets = [];
export const unknownTickets = [];
export const reportPeriod = null;
export const report = {};
export const queues = [];
export const trend = [];

export const articleCategories = ['All categories'];
export const supportArticles = [];
export const escalationTimeline = [];
export const timelineTicket = null;

export const responsePanels = [
  { id: 'reply', label: 'Public reply' },
  { id: 'note', label: 'Internal note' },
];

export const responseFields = {
  reply: { field: 'Reply text', command: 'Send reply', explanation: 'Sending replies is unavailable.' },
  note: { field: 'Note text', command: 'Save note', explanation: 'Saving notes is unavailable.' },
};
