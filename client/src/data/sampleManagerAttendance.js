import { sampleAttendanceCorrectionHistory, sampleAttendanceMonth, sampleAttendanceWeek } from './sampleAttendance.js';
import { approvedLeaveOn, exceptions, team } from './sampleManager.js';
import { sampleMyProfile } from './samplePeople.js';

const { businessDate } = sampleAttendanceWeek;
const regular = { clockIn: '9:00 AM', clockOut: '5:00 PM', status: 'Complete' };

// Sample variations on the regular punches, independent of scheduled hours.
const punches = {
  'sample-person-ava-reyes': {
    '2026-12-14': { clockIn: '8:57 AM', clockOut: '5:04 PM' },
    '2026-12-16': { clockOut: '5:07 PM' },
    '2026-12-18': { clockIn: '8:58 AM' },
  },
  'sample-person-liam-cruz': {
    '2026-12-15': { clockIn: '8:55 AM' },
    '2026-12-17': { clockOut: '5:10 PM' },
  },
  'sample-person-ina-del-rosario': {
    '2026-12-16': { clockIn: '8:52 AM', clockOut: '5:02 PM' },
  },
  'sample-person-sam-lim': {
    '2026-12-14': { clockOut: '5:12 PM' },
    '2026-12-17': { clockIn: '8:59 AM' },
    '2026-12-18': { clockIn: '8:56 AM' },
  },
  'sample-person-nia-garcia': {
    '2026-12-15': { clockIn: '8:58 AM', clockOut: '5:06 PM' },
    '2026-12-16': { clockIn: '8:55 AM' },
  },
};

function memberDay(member, day) {
  const exception = exceptions.find(item => item.memberId === member.id && item.day === day.date);
  if (exception) {
    return {
      clockIn: exception.clockIn, clockOut: exception.clockOut, status: exception.issue,
      flagged: true, exceptionId: exception.id,
      correction: sampleAttendanceCorrectionHistory.find(request => request.id === exception.correctionId),
    };
  }

  // Keep earlier records in sync with the employee's attendance history.
  if (member.id === sampleMyProfile.id) {
    return {
      clockIn: day.clockIn, clockOut: day.clockOut, status: day.status,
      flagged: day.status !== 'On shift' && day.historyStatus !== 'good',
      correction: sampleAttendanceCorrectionHistory.find(request => request.day.date === day.date),
    };
  }

  if (approvedLeaveOn(day.date).some(absence => absence.memberId === member.id)) return { status: 'On leave' };
  const recorded = { ...regular, ...punches[member.id]?.[day.date] };
  if (day.date !== businessDate) return recorded;
  if (member.status === 'On shift') return { clockIn: recorded.clockIn, status: member.status };
  return { status: member.status };
}

// Group the fixed date-only history into workweeks without consulting the device clock.
const weekDates = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const workweeks = [];
for (const day of sampleAttendanceMonth.days) {
  if (!workweeks.length || new Date(day.date).getUTCDay() === 1) workweeks.push([]);
  workweeks.at(-1).push(day);
}

export const managerAttendanceWeeks = workweeks.map(history => {
  const label = weekDates.formatRange(new Date(history[0].date), new Date(history.at(-1).date));
  const days = history.map(({ date, dateLabel }) => ({
    date, dateLabel, weekday: dateLabel.slice(0, 3), number: Number(date.slice(-2)),
  }));
  const rows = team.map(member => {
    const records = history.map((day, index) => ({ ...days[index], ...memberDay(member, day) }));
    return { member, records, flags: records.filter(record => record.flagged) };
  });
  const flags = rows.flatMap(row => row.flags);
  const flaggedDates = new Set(flags.map(record => record.date));
  return { label, days, rows, flaggedDates, exceptionCount: flags.length };
});
