// Public-safe work information. These fictional IDs never identify signed-in accounts.
export const samplePeople = [
  {
    id: 'sample-person-maya-chen', name: 'Maya Chen', employeeNumber: 'NX-1042',
    title: 'People Operations Specialist', department: 'People & Culture', team: 'People Operations',
    managerId: 'sample-person-jordan-vale', managerName: 'Jordan Vale',
    email: 'maya.chen@example.com', location: 'Manila office',
    startDate: '2023-04-17', startDateLabel: '17 April 2023', employmentStatus: 'Active',
  },
  {
    id: 'sample-person-elliot-reed', name: 'Elliot Reed', employeeNumber: 'NX-1086',
    title: 'Workplace Coordinator', department: 'Operations', team: 'Workplace Experience',
    managerId: null, managerName: null,
    email: 'elliot.reed@example.com', location: 'Manila office',
    startDate: '2024-06-03', startDateLabel: '3 June 2024', employmentStatus: 'Active',
  },
  {
    id: 'sample-person-jordan-vale', name: 'Jordan Vale', employeeNumber: 'NX-1021',
    title: 'People Operations Manager', department: 'People & Culture', team: 'People Operations',
    managerId: null, managerName: null,
    email: 'jordan.vale@example.com', location: 'Manila office',
    startDate: '2021-09-06', startDateLabel: '6 September 2021', employmentStatus: 'Active',
  },
];

export const sampleMyProfile = samplePeople[0];
