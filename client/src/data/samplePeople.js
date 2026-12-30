// Public-safe work information. These fictional IDs never identify signed-in accounts.
export const samplePeople = [
  {
    id: 'sample-person-maya-chen', name: 'Maya Chen', initials: 'MC', employeeNumber: 'NX-1042',
    title: 'People Operations Specialist', department: 'People & Culture', team: 'People Operations',
    managerId: 'sample-person-jordan-vale', managerName: 'Jordan Vale',
    email: 'maya.chen@example.com', slackUsername: '@maya.chen', location: 'Manila office',
    startDate: '2023-04-17', startDateLabel: '17 April 2023', employmentStatus: 'Active',
  },
  {
    id: 'sample-person-elliot-reed', name: 'Elliot Reed', initials: 'ER', employeeNumber: 'NX-1086',
    title: 'Workplace Coordinator', department: 'Operations', team: 'Workplace Experience',
    managerId: null, managerName: null,
    email: 'elliot.reed@example.com', slackUsername: '@elliot.reed', location: 'Manila office',
    startDate: '2024-06-03', startDateLabel: '3 June 2024', employmentStatus: 'Active',
  },
  {
    id: 'sample-person-jordan-vale', name: 'Jordan Vale', initials: 'JV', employeeNumber: 'NX-1021',
    title: 'People Operations Manager', department: 'People & Culture', team: 'People Operations',
    managerId: null, managerName: null,
    email: 'jordan.vale@example.com', slackUsername: '@jordan.vale', location: 'Manila office',
    startDate: '2021-09-06', startDateLabel: '6 September 2021', employmentStatus: 'Active',
  },
  {
    id: 'sample-person-valentina-santos-rivera', name: 'Valentina Alessandra Santos-Rivera', initials: 'VS', employeeNumber: 'NX-1094',
    title: 'Senior Frontend Engineer', department: 'Engineering', team: 'Employee Experience',
    managerId: 'sample-person-amir-patel', managerName: 'Amir Patel',
    email: 'valentina.santos-rivera@example.com', slackUsername: '@valentina.santos', location: 'Manila office',
    startDate: '2024-08-12', startDateLabel: '12 August 2024', employmentStatus: 'Active',
  },
  {
    id: 'sample-person-amir-patel', name: 'Amir Patel', initials: 'AP', employeeNumber: 'NX-1018',
    title: 'Engineering Manager', department: 'Engineering', team: 'Employee Experience',
    managerId: null, managerName: null,
    email: 'amir.patel@example.com', slackUsername: '@amir.patel', location: 'Manila office',
    startDate: '2021-03-08', startDateLabel: '8 March 2021', employmentStatus: 'Active',
  },
  {
    id: 'sample-person-noah-brooks', name: 'Noah Brooks', initials: 'NB', employeeNumber: 'NX-1036',
    title: 'Operations Manager', department: 'Operations', team: 'Workplace Experience',
    managerId: null, managerName: null,
    email: 'noah.brooks@example.com', slackUsername: '@noah.brooks', location: 'Manila office',
    startDate: '2022-11-14', startDateLabel: '14 November 2022', employmentStatus: 'Active',
  },
];

export const sampleMyProfile = samplePeople[0];

// Shared work identities outside the six-person directory example.
export const sampleSupportAgent = {
  name: 'Sam Lee', initials: 'SL', employeeNumber: 'NX-1051', email: 'sam.lee@example.com',
};
export const samplePendingHire = {
  name: 'Mateo Reyes', initials: 'MR', employeeNumber: 'NX-1109', email: 'mateo.reyes@example.com',
};

// Display-ready roster context and choices; inspecting a choice never filters people.
export const sampleDirectory = {
  summary: '6 people across 3 departments',
  departments: ['All departments', 'People & Culture', 'Operations', 'Engineering'],
};
