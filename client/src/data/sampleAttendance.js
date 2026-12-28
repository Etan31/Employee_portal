const regularShift = {
  schedule: '9:00 AM–5:00 PM',
  clockIn: '9:00 AM',
  clockOut: '5:00 PM',
  recorded: 8,
  scheduled: 8,
  lateMinutes: 0,
  status: 'Complete',
  tone: 'positive',
  historyStatus: 'good',
};

const snapshotTime = '2:30 PM';
const currentShift = {
  ...regularShift,
  clockOut: null,
  recorded: 5.5,
  status: 'On shift',
  historyStatus: 'action',
  note: `This shift was still in progress at ${snapshotTime}. The clock-out was not recorded at that time.`,
};

export const sampleAttendanceWeek = {
  period: '14–18 Dec 2026',
  businessDate: '2026-12-18',
  dateLabel: 'Friday, 18 December 2026',
  timeZone: 'Asia/Manila',
  timeZoneLabel: 'Manila time (PHT)',
  snapshotTime,
  asOf: `${snapshotTime} on Friday`,
  shift: currentShift,
  recordedHours: 37,
  scheduledHours: 40,
  days: [
    { ...regularShift, date: '2026-12-14', label: 'Mon', dateLabel: 'Mon, 14 Dec' },
    { ...regularShift, date: '2026-12-15', label: 'Tue', dateLabel: 'Tue, 15 Dec', clockOut: '4:30 PM', recorded: 7.5,
      status: 'Early clock-out', tone: 'warning', historyStatus: 'action' },
    { ...regularShift, date: '2026-12-16', label: 'Wed', dateLabel: 'Wed, 16 Dec' },
    { ...regularShift, date: '2026-12-17', label: 'Thu', dateLabel: 'Thu, 17 Dec' },
    { ...currentShift, date: '2026-12-18', label: 'Fri', dateLabel: 'Fri, 18 Dec' },
  ],
};

// Month to date uses authored weekly totals. A missing duration is excluded from recorded hours.
export const sampleAttendanceMonth = {
  period: '1–18 Dec 2026',
  recordedHours: 92.75,
  scheduledHours: 112,
  note: 'The recorded total excludes 10 Dec, when the clock-out was missing.',
  chartValues: [
    { label: '1–4 Dec', dateLabel: '1–4 Dec 2026', recorded: 23.75, scheduled: 32 },
    { label: '7–11 Dec', dateLabel: '7–11 Dec 2026', recorded: 32, scheduled: 40 },
    { label: '14–18 Dec', dateLabel: sampleAttendanceWeek.period,
      recorded: sampleAttendanceWeek.recordedHours, scheduled: sampleAttendanceWeek.scheduledHours },
  ],
  days: [
    { ...regularShift, date: '2026-12-01', dateLabel: 'Tue, 1 Dec' },
    { ...regularShift, date: '2026-12-02', dateLabel: 'Wed, 2 Dec' },
    { ...regularShift, date: '2026-12-03', dateLabel: 'Thu, 3 Dec', clockIn: '9:15 AM', recorded: 7.75,
      lateMinutes: 15, status: 'Late arrival', tone: 'warning', historyStatus: 'action' },
    { ...regularShift, date: '2026-12-04', dateLabel: 'Fri, 4 Dec', clockIn: null, clockOut: null,
      recorded: 0, lateMinutes: null, status: 'Absent', tone: 'neutral', historyStatus: 'missing',
      note: 'No hours were worked on this shift.' },
    { ...regularShift, date: '2026-12-07', dateLabel: 'Mon, 7 Dec' },
    { ...regularShift, date: '2026-12-08', dateLabel: 'Tue, 8 Dec' },
    { ...regularShift, date: '2026-12-09', dateLabel: 'Wed, 9 Dec' },
    { ...regularShift, date: '2026-12-10', dateLabel: 'Thu, 10 Dec', clockOut: null, recorded: null,
      status: 'Missing clock-out', tone: 'warning', historyStatus: 'action',
      note: 'The recorded duration is unavailable because the clock-out is missing.' },
    { ...regularShift, date: '2026-12-11', dateLabel: 'Fri, 11 Dec' },
    ...sampleAttendanceWeek.days,
  ],
};

export const sampleAttendanceHistoryByMonth = new Map();
for (const day of sampleAttendanceMonth.days) {
  const month = day.date.slice(0, 7);
  if (!sampleAttendanceHistoryByMonth.has(month)) sampleAttendanceHistoryByMonth.set(month, []);
  sampleAttendanceHistoryByMonth.get(month).push(day);
}

const pendingCorrection = {
  id: 'COR-1042',
  day: sampleAttendanceWeek.days.find(day => day.date === '2026-12-15'),
  dateLabel: 'Tuesday, 15 December 2026',
  punch: 'clockOut',
  punchLabel: 'Clock-out',
  proposedTime: '5:00 PM',
  reason: 'The shift ended after the recorded clock-out.',
  status: 'Under review',
  tone: 'info',
};

export const sampleAttendanceCorrectionHistory = [
  pendingCorrection,
  {
    id: 'COR-1031',
    day: sampleAttendanceMonth.days.find(day => day.date === '2026-12-03'),
    dateLabel: 'Thursday, 3 December 2026',
    punch: 'clockIn',
    punchLabel: 'Clock-in',
    proposedTime: '9:00 AM',
    reason: 'I requested a correction to the start of the shift.',
    status: 'Declined',
    tone: 'neutral',
  },
];

export const sampleAttendanceCorrectionForm = {
  day: sampleAttendanceMonth.days.find(day => day.date === '2026-12-10'),
  dateLabel: 'Thursday, 10 December 2026',
  punch: 'clockOut',
  punchLabel: 'Clock-out',
  proposedTime: '5:00 PM',
  reason: 'Missed clock-out.',
  reasonError: 'Example error: Describe when you finished your shift.',
};

// The dashboard shows the pending request only.
export const sampleAttendanceCorrections = [{
  id: pendingCorrection.id,
  title: 'Attendance correction',
  date: pendingCorrection.day.date,
  dateLabel: '15 Dec',
  summary: 'Clock-out correction',
  status: pendingCorrection.status,
  tone: pendingCorrection.tone,
  fields: [
    ['Attendance date', pendingCorrection.dateLabel],
    ['Recorded clock-out', `${pendingCorrection.day[pendingCorrection.punch]} PHT`],
    ['Proposed clock-out', `${pendingCorrection.proposedTime} PHT`],
    ['Reason', pendingCorrection.reason],
  ],
}];
