export const responsePanels = [
  { id: 'reply', label: 'Public reply' },
  { id: 'note', label: 'Internal note' },
];

// Prepared response layouts. They are separate from the ticket conversation.
export const responseExamples = {
  reply: {
    field: 'Reply text',
    text: 'Thanks for the update. I’ll follow up here when the support team has a next step.',
    command: 'Send reply',
    explanation: 'Sending replies is unavailable in this preview.',
  },
  note: {
    field: 'Note text',
    text: 'Internal note example',
    command: 'Save note',
    explanation: 'Saving notes is unavailable in this preview.',
  },
};
