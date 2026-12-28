import { departments, lifecycleStages, workRecordsById } from './sampleHR.js';

const nia = workRecordsById.get('sample-person-nia-garcia');
const elliot = workRecordsById.get('sample-person-elliot-reed');
const jordan = workRecordsById.get('sample-person-jordan-vale');
const amir = workRecordsById.get('sample-person-amir-patel');
const noah = workRecordsById.get('sample-person-noah-brooks');

export const departmentOptions = departments.map(({ name }) => name);
export const managerOptions = ['No assigned manager', jordan.name, amir.name, noah.name];

export const newStaff = {
  employeeNumber: 'NX-1110',
  name: 'Leila Gomez',
  title: 'Workplace Assistant',
  department: noah.department,
  managerName: noah.name,
  email: 'leila.gomez@example.com',
  startDateLabel: '18 January 2027',
  reason: 'Prepare the work record for a future hire.',
};

const cases = {
  Preboarding: [
    {
      id: 'sample-lifecycle-isabel-tan', name: 'Isabel Tan', initials: 'IT',
      employeeNumber: 'NX-1108', title: 'People Operations Associate',
      department: jordan.department, managerName: jordan.name, email: 'isabel.tan@example.com',
      startDateLabel: '4 January 2027', employmentStatus: 'Awaiting onboarding',
      milestoneLabel: 'Planned start', milestoneDate: '4 Jan 2027',
      status: 'Ready to request', tone: 'positive',
      provisioning: {
        eligible: true,
        label: 'Eligible for an account request',
        reason: 'Work details are complete for the planned start.',
      },
      reason: 'Confirm the reporting line before the planned start.',
    },
    {
      id: 'sample-lifecycle-mateo-reyes', name: 'Mateo Reyes', initials: 'MR',
      employeeNumber: 'NX-1109', title: 'Frontend Engineer',
      department: amir.department, managerName: amir.name, email: 'mateo.reyes@example.com',
      startDateLabel: '11 January 2027', employmentStatus: 'Awaiting onboarding',
      milestoneLabel: 'Planned start', milestoneDate: '11 Jan 2027',
      status: 'Request pending', tone: 'warning',
      provisioning: { label: 'Provisioning request pending' },
      reason: 'Confirm the job title for the new work record.',
    },
  ],
  Onboarding: [
    {
      ...nia,
      milestoneLabel: 'Started', milestoneDate: '14 Dec 2026',
      status: 'In progress', tone: 'neutral',
      provisioning: { label: 'Account already in place' },
      reason: 'Confirm the reporting line during onboarding.',
    },
  ],
  Offboarding: [
    {
      ...elliot,
      milestoneLabel: 'Planned exit', milestoneDate: '30 Dec 2026',
      status: 'Exit pending', tone: 'warning',
      provisioning: { label: 'Provisioning unavailable during offboarding' },
      reason: 'Confirm the workplace handover owner.',
      exit: {
        date: '30 December 2026',
        reason: 'Complete a planned employment separation.',
      },
    },
  ],
};

export const lifecycleGroups = lifecycleStages.map(({ label, count }) => ({
  id: label.toLowerCase(),
  label,
  count,
  people: cases[label],
}));
