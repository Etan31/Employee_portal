export const sampleAttendanceWeek = {
  period: '14–18 Dec 2026',
  businessDate: '2026-12-18',
  dateLabel: 'Friday, 18 December 2026',
  timeZoneLabel: 'Manila time (PHT)',
  asOf: '2:30 PM on Friday',
  shift: {
    schedule: '9:00 AM–5:00 PM',
    clockIn: '9:00 AM',
    clockOut: null,
    status: 'On shift',
  },
  recordedHours: 37,
  scheduledHours: 40,
  days: [
    { date: '2026-12-14', label: 'Mon', dateLabel: 'Mon, 14 Dec', recorded: 8, scheduled: 8 },
    { date: '2026-12-15', label: 'Tue', dateLabel: 'Tue, 15 Dec', recorded: 7.5, scheduled: 8 },
    { date: '2026-12-16', label: 'Wed', dateLabel: 'Wed, 16 Dec', recorded: 8, scheduled: 8 },
    { date: '2026-12-17', label: 'Thu', dateLabel: 'Thu, 17 Dec', recorded: 8, scheduled: 8 },
    { date: '2026-12-18', label: 'Fri', dateLabel: 'Fri, 18 Dec', recorded: 5.5, scheduled: 8 },
  ],
};

export const sampleAttendanceCorrections = [{
  id: 'COR-1042',
  title: 'Attendance correction',
  date: '2026-12-15',
  dateLabel: '15 Dec',
  summary: 'Clock-out correction',
  status: 'Under review',
  tone: 'info',
  fields: [
    ['Attendance date', 'Tuesday, 15 December 2026'],
    ['Recorded clock-out', '4:30 PM PHT'],
    ['Proposed clock-out', '5:00 PM PHT'],
    ['Reason', 'The shift ended after the recorded clock-out.'],
  ],
}];
