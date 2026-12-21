export const sampleLeaveBalance = {
  date: '2026-12-18',
  dateLabel: '18 Dec 2026',
  totalHours: 80,
  types: [
    { id: 'annual', label: 'Annual leave', hours: 48 },
    { id: 'sick', label: 'Sick leave', hours: 24 },
    { id: 'personal', label: 'Personal leave', hours: 8 },
  ],
};

export const sampleLeaveRequests = [{
  id: 'LV-1028',
  title: 'Annual leave',
  date: '2026-12-23',
  dateLabel: '23 Dec',
  summary: '8 hours',
  status: 'Awaiting approval',
  tone: 'attention',
  fields: [
    ['Leave date', 'Wednesday, 23 December 2026'],
    ['Requested hours', '8 h'],
    ['Submitted', 'Thursday, 17 December 2026'],
    ['Review path', 'Reporting manager'],
  ],
}];
