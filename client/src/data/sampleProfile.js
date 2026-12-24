// Fictional, public-safe profile examples. Never associated with session identifiers.
export const sampleProfileDetails = {
  'sample-person-maya-chen': {
    personal: {
      preferredName: 'Maya', pronouns: 'She / her', email: 'maya.chen@example.net',
      phone: '+1 202-555-0142', birthDate: '16 May 1994', address: 'Not provided',
    },
    emergencyContacts: [
      { id: 'sample-emergency-alex', name: 'Alex Chen', relationship: 'Sibling', priority: 'Primary',
        phone: '+1 202-555-0116', email: 'alex.chen@example.com' },
      { id: 'sample-emergency-nora', name: 'Nora Chen', relationship: 'Parent', priority: 'Alternate',
        phone: '+1 202-555-0189', email: 'nora.chen@example.com' },
    ],
    documents: [
      { id: 'sample-profile-agreement', title: 'Employment agreement', category: 'Employment', version: 'Original',
        date: '2023-04-17', dateLabel: '17 April 2023', description: 'Example record of an employment agreement and its issue date.' },
      { id: 'sample-profile-job-description', title: 'Job description', category: 'Employment', version: 'Version 2',
        date: '2026-12-02', dateLabel: '2 December 2026', description: 'Example summary of responsibilities for a People Operations Specialist.' },
      { id: 'sample-profile-handbook', title: 'Employee handbook', category: 'HR guidance', version: 'Version 2026.2',
        date: '2026-12-01', dateLabel: '1 December 2026', description: 'Example reference for workplace guidance and employee resources.' },
      { id: 'sample-profile-privacy', title: 'Employee privacy notice', category: 'HR guidance', version: 'Version 1.3',
        date: '2026-10-01', dateLabel: '1 October 2026', description: 'Example reference for how employment information is handled.' },
      { id: 'sample-profile-onboarding', title: 'Onboarding checklist', category: 'Onboarding', version: 'Original',
        date: '2023-04-17', dateLabel: '17 April 2023', description: 'Example record of the documents included during onboarding.' },
    ],
  },
};
