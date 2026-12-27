import { sampleMyProfile } from './samplePeople.js';

export const sampleLeaveBalance = {
  date: '2026-12-18',
  dateLabel: '18 Dec 2026',
  period: '2026 leave year',
  totalHours: 80,
  types: [
    { id: 'annual', label: 'Annual leave', hours: 48 },
    { id: 'sick', label: 'Sick leave', hours: 24 },
    { id: 'personal', label: 'Personal leave', hours: 8 },
  ],
};

const pendingLeaveDate = 'Wednesday, 23 December 2026';

export const sampleLeaveRequests = [{
  id: 'LV-1028',
  title: 'Annual leave',
  date: '2026-12-23',
  dateLabel: '23 Dec',
  fullDateLabel: pendingLeaveDate,
  summary: '8 hours',
  status: 'Awaiting approval',
  tone: 'attention',
  fields: [
    ['Leave date', pendingLeaveDate],
    ['Requested hours', '8 h'],
    ['Submitted', 'Thursday, 17 December 2026'],
    ['Review path', 'Reporting manager'],
  ],
}];

export const sampleLeaveHistory = [
  {
    id: 'LV-1022',
    title: 'Personal leave',
    date: '2026-12-16',
    fullDateLabel: 'Wednesday, 16 December 2026',
    summary: '4 hours',
    status: 'Rejected',
    tone: 'danger',
    fields: [
      ['Leave date', 'Wednesday, 16 December 2026'],
      ['Requested hours', '4 hours'],
      ['Submitted', 'Monday, 14 December 2026'],
      ['Review path', 'Reporting manager'],
      ['Decision date', 'Tuesday, 15 December 2026'],
      ['Decision note', 'Coverage was unavailable for this shift.'],
    ],
  },
  {
    id: 'LV-1014',
    title: 'Annual leave',
    date: '2026-11-27',
    fullDateLabel: 'Friday, 27 November 2026',
    summary: '8 hours',
    status: 'Approved',
    tone: 'positive',
    fields: [
      ['Leave date', 'Friday, 27 November 2026'],
      ['Requested hours', '8 hours'],
      ['Submitted', 'Friday, 20 November 2026'],
      ['Review path', 'Reporting manager'],
      ['Decision date', 'Monday, 23 November 2026'],
    ],
  },
];

export const sampleLeaveForm = {
  type: 'personal-appointment',
  startDate: '2026-12-28',
  endDate: '2026-12-28',
  hours: 4,
  reviewPath: sampleMyProfile.managerName,
};

export const sampleLeaveTypeOptions = [
  { id: 'personal-appointment', label: 'Personal appointment' },
  { id: 'family-emergency', label: 'Family emergency', requiresReason: true },
  { id: 'medical-recovery', label: 'Illness / Medical recovery' },
  { id: 'vacation', label: 'Rest / Vacation' },
  { id: 'travel', label: 'Travel / Relocation' },
  { id: 'official-business', label: 'Official business / Errand' },
  { id: 'other', label: 'Other', requiresReason: true },
  { id: 'unpaid-leave', label: 'Unpaid Leave', requiresReason: true },
];

export const sampleLeaveHourOptions = [1, 2, 3, 4, 5, 6, 7, 8];

export const sampleLeaveCancellationReason = 'Plans changed.';
