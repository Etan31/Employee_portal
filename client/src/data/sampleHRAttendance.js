import { sampleAttendanceWeek } from './sampleAttendance.js';
import { attendanceSummary, workforce } from './sampleHR.js';
import { managerAttendanceWeeks } from './sampleManagerAttendance.js';

export const attendanceDate = attendanceSummary.businessDate;
export const attendanceTimeZone = sampleAttendanceWeek.timeZoneLabel;

const employeeShift = sampleAttendanceWeek.days.find(day => day.date === attendanceDate);
const managerWeek = managerAttendanceWeeks.find(week => week.days.some(day => day.date === attendanceDate));
const managerRecords = new Map(managerWeek.rows.map(({ member, records }) => [
  member.id, records.find(record => record.date === attendanceDate),
]));

// Fixed display durations for the rows with distinct punches or no complete pair.
const workedHours = {
  'sample-person-ava-reyes': '8 h 7 min',
  'sample-person-elliot-reed': '0 h',
  'sample-person-ina-del-rosario': '8 h 10 min',
  'sample-person-liam-cruz': null,
  'sample-person-nia-garcia': '8 h 5 min',
};

const summaryIssues = new Map(attendanceSummary.exceptions.map(({ id, issue }) => [id, issue]));

export const attendanceRoster = workforce.map(employee => {
  const issue = summaryIssues.get(employee.id);
  const record = managerRecords.get(employee.id) ?? employeeShift;
  const absent = issue === 'Absent';

  return {
    employee,
    clockIn: absent ? null : record.clockIn,
    clockOut: absent ? null : record.clockOut,
    schedule: employeeShift.schedule,
    scheduledHours: `${employeeShift.scheduled} h`,
    worked: Object.hasOwn(workedHours, employee.id) ? workedHours[employee.id] : `${employeeShift.recorded} h`,
    status: issue ?? record.status,
    tone: absent ? 'danger' : issue ? 'warning' : 'positive',
  };
});

export const attendanceIssues = attendanceSummary.exceptions.map(({ id }) =>
  attendanceRoster.find(row => row.employee.id === id),
);
export const attendanceEmployeeOptions = ['All employees', ...workforce.map(employee => employee.name)];
