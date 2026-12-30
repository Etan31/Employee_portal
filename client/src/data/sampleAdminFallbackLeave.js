import { sampleLeaveBalance } from './sampleLeave.js';
import { samplePeople } from './samplePeople.js';

const elliot = samplePeople.find(person => person.id === 'sample-person-elliot-reed');
const valentina = samplePeople.find(person => person.id === 'sample-person-valentina-santos-rivera');
const noah = samplePeople.find(person => person.id === 'sample-person-noah-brooks');
const leaveTypes = Object.fromEntries(sampleLeaveBalance.types.map(({ id, label }) => [id, label]));

// Separate cases from employee requests and the manager review queue.
export const pendingFallbackLeave = [
  {
    id: 'LV-FB-031', employee: elliot, leaveType: leaveTypes.annual, hours: 16, status: 'Pending review',
    startDate: '2026-12-21', endDate: '2026-12-22', startLabel: '21 Dec', endLabel: '22 Dec 2026',
    routedAt: '2026-12-17T14:20:00+08:00', routedAtLabel: '17 Dec 2026 · 2:20 PM PHT',
    routeReason: 'No manager assigned',
    routeDetail: 'The employee had no assigned manager when the request was submitted.',
    requestReason: 'Planned time off.',
    decisionReasons: {
      approve: 'The request meets the annual leave policy and coverage was confirmed.',
      reject: 'Coverage could not be confirmed for the requested dates.',
    },
  },
  {
    id: 'LV-FB-032', employee: valentina, leaveType: leaveTypes.personal, hours: 4, status: 'Pending review',
    startDate: '2026-12-23', startLabel: '23 Dec 2026',
    routedAt: '2026-12-18T09:15:00+08:00', routedAtLabel: '18 Dec 2026 · 9:15 AM PHT',
    routeReason: 'Manager unavailable',
    routeDetail: 'The assigned manager was unavailable and no eligible delegate could review the request.',
    requestReason: 'Afternoon appointment.',
    decisionReasons: {
      approve: 'The request meets the personal leave policy and coverage was confirmed.',
      reject: 'The requested hours need to be confirmed before resubmission.',
    },
  },
];

export const historicalFallbackLeave = [
  {
    id: 'LV-FB-028', employee: noah, leaveType: leaveTypes.sick, hours: 8, status: 'Approved',
    startDate: '2026-12-11', startLabel: '11 Dec 2026',
    routedAt: '2026-12-11T08:15:00+08:00', routedAtLabel: '11 Dec 2026 · 8:15 AM PHT',
    routeReason: 'No manager assigned',
    routeDetail: 'The employee had no assigned manager when the request was submitted.',
    requestReason: 'Time off for recovery.',
    decision: {
      at: '2026-12-11T10:30:00+08:00', atLabel: '11 Dec 2026 · 10:30 AM PHT',
      reason: 'The requested hours met the sick leave policy.',
    },
  },
  {
    id: 'LV-FB-026', employee: valentina, leaveType: leaveTypes.annual, hours: 8, status: 'Rejected',
    startDate: '2026-12-10', startLabel: '10 Dec 2026',
    routedAt: '2026-12-08T11:00:00+08:00', routedAtLabel: '8 Dec 2026 · 11:00 AM PHT',
    routeReason: 'Manager unavailable',
    routeDetail: 'The assigned manager was unavailable and no eligible delegate could review the request.',
    requestReason: 'Planned time off.',
    decision: {
      at: '2026-12-09T13:45:00+08:00', atLabel: '9 Dec 2026 · 1:45 PM PHT',
      reason: 'Coverage was unavailable for the requested date.',
    },
  },
];
