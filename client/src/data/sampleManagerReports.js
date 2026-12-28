import { attendanceTrend, coverage, reportPeriod } from './sampleManager.js';

export const teamReportContext = `${reportPeriod} · ${coverage.total} direct reports`;

export const teamReportRanges = [
  `${reportPeriod} (shown)`,
  '7–11 Dec 2026 (unavailable)',
];

export const teamReportMeasures = [
  {
    id: 'attendance', label: 'Attendance', metric: 'Attendance rate', series: 'On shift',
    value: '90%', detail: '27 of 30 scheduled observations on shift',
    scaleMax: 6, unit: 'People',
  },
  {
    id: 'leave', label: 'Leave', metric: 'Approved leave', series: 'Approved leave',
    value: '16 h', detail: 'Approved leave across 2 days',
    scaleMax: 8, unit: 'Hours',
  },
  {
    id: 'tasks', label: 'Tasks', metric: 'Task completion', series: 'Tasks completed',
    value: '33%', detail: '4 of 12 tasks completed · 8 open',
    scaleMax: 2, unit: 'Tasks',
  },
];

const dailyDetails = {
  Mon: { date: 'Mon 14', leave: 0, tasks: 1 },
  Tue: { date: 'Tue 15', leave: 0, tasks: 1 },
  Wed: { date: 'Wed 16', leave: 0, tasks: 1 },
  Thu: { date: 'Thu 17', leave: 8, tasks: 1 },
  Fri: { date: 'Fri 18', leave: 8, tasks: 0 },
};

export const teamReportDays = attendanceTrend.map(({ day, value }) => ({
  id: day,
  attendance: value,
  ...dailyDetails[day],
}));

export const teamReportTable = teamReportDays.map(({ attendance, leave, ...day }) => ({
  ...day,
  attendance: `${attendance} / ${coverage.total}`,
  leave: `${leave} h`,
}));
