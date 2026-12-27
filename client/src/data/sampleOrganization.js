import { samplePeople } from './samplePeople.js';

// Department references for the shared organization examples.
export const sampleDepartments = {
  people: { id: 'sample-department-people', name: 'People & Culture', parent: 'Company' },
  engineering: { id: 'd1', name: 'Engineering', parent: 'Company' },
  operations: { id: 'sample-department-operations', name: 'Operations', parent: 'Company' },
};

const people = new Map(samplePeople.map(person => [person.id, person]));

// Prepared display branches. The people and their reporting labels come from E03.
export const sampleOrganization = {
  summary: [
    { label: 'People', value: 6 },
    { label: 'Departments', value: 3 },
    { label: 'Reporting levels', value: 2 },
  ],
  branches: [
    {
      department: sampleDepartments.people,
      headcount: 2,
      roots: [{
        person: people.get('sample-person-jordan-vale'),
        reports: [{ person: people.get('sample-person-maya-chen') }],
      }],
    },
    {
      department: sampleDepartments.engineering,
      headcount: 2,
      roots: [{
        person: people.get('sample-person-amir-patel'),
        reports: [{ person: people.get('sample-person-valentina-santos-rivera') }],
      }],
    },
    {
      department: sampleDepartments.operations,
      headcount: 2,
      notice: 'Elliot Reed has no assigned manager.',
      roots: [
        { person: people.get('sample-person-noah-brooks') },
        { person: people.get('sample-person-elliot-reed'), missingManager: true },
      ],
    },
  ],
};
