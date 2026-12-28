import { workforce } from './sampleHR.js';
import { sampleLeaveBalance, sampleLeaveHistory } from './sampleLeave.js';
import { sampleMyProfile } from './samplePeople.js';

const person = workforce.find(({ id }) => id === sampleMyProfile.id);
const type = sampleLeaveBalance.types.find(({ id }) => id === 'annual');
const approvedLeave = sampleLeaveHistory.find(({ id }) => id === 'LV-1014');

export const sampleHRLeaveAdjustments = {
  person,
  type,
  period: sampleLeaveBalance.period,
  date: sampleLeaveBalance.date,
  dateLabel: sampleLeaveBalance.dateLabel,
  opening: { hours: 52, date: '2026-11-01', dateLabel: '1 Nov 2026' },
  personOptions: workforce.slice(0, 3).map(({ name }) => name),
  typeOptions: sampleLeaveBalance.types.map(({ label }) => label),
  movements: [
    {
      id: approvedLeave.id,
      date: approvedLeave.date,
      dateLabel: approvedLeave.fullDateLabel,
      label: 'Approved annual leave',
      direction: 'debit',
      amount: '−8 h',
      balance: 48,
      reason: 'Approved annual leave taken on 27 November.',
    },
    {
      id: 'LA-0027',
      date: '2026-11-12',
      dateLabel: 'Thursday, 12 November 2026',
      label: 'Carryover correction',
      direction: 'credit',
      amount: '+4 h',
      balance: 56,
      reason: 'Restored approved carryover hours from the previous leave year.',
    },
  ],
  proposal: {
    before: type.hours,
    after: 52,
    direction: 'credit',
    amount: '+4 h',
    reason: 'Restore four hours confirmed in the year-end carryover review.',
  },
};
