import { sampleDepartments } from './sampleOrganization.js';
import { samplePeople } from './samplePeople.js';

const { engineering, operations, people } = sampleDepartments;

function teamUnit(department, id, proposedName) {
  return {
    id,
    name: samplePeople.find(person => person.department === department.name)?.team,
    parent: department.name,
    kind: 'Nested unit',
    proposedName,
  };
}

// Keep configured departments and team names aligned with the organization and people views.
export const organizationRoots = [
  {
    ...engineering,
    kind: 'Root department',
    proposedName: 'Engineering Services',
    children: [teamUnit(engineering, 'sample-unit-employee-experience', 'Employee Platform Experience')],
  },
  {
    ...people,
    kind: 'Root department',
    proposedName: 'People & Workplace Culture',
    children: [teamUnit(people, 'sample-unit-people-operations', 'People Services')],
  },
  {
    ...operations,
    kind: 'Root department',
    proposedName: 'Business Operations',
    children: [teamUnit(operations, 'sample-unit-workplace-experience', 'Workplace Services')],
  },
];

export const unassignedUnit = {
  id: 'sample-unit-business-planning',
  name: 'Business Planning',
  parent: null,
  kind: 'Standalone unit',
  proposedName: 'Business Planning & Strategy',
};

export const proposedDepartment = {
  name: 'Finance',
  parent: engineering.parent,
};
