import { sampleDecemberHolidays, sampleLongWeekends } from './sampleHolidays.js';
import { sampleLeaveBalance, sampleLeaveRequests } from './sampleLeave.js';

export const calendarWeekdays = [
  ['Sun', 'Sunday'], ['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'],
  ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday'],
];

export const calendarCategories = {
  company: 'Company event',
  holiday: 'Public holiday',
  leave: 'Pending leave',
};

export const calendarOwnLeaveAccess = { permissions: ['time.self'] };

const yearEndBriefing = {
  id: 'calendar-briefing',
  title: 'Year-end operations and workplace readiness briefing',
  date: '2026-12-21',
  fullDate: 'Monday, 21 December 2026',
  category: 'company',
  description: 'A briefing on office hours and support coverage over the holiday break.',
};

const [christmasDay, rizalDay] = sampleDecemberHolidays.map(holiday => ({
  ...holiday,
  fullDate: holiday.dateLabel,
  category: 'holiday',
  details: [['Holiday pay', holiday.paid ? 'Paid holiday' : 'Unpaid holiday']],
}));

const [leaveRequest] = sampleLeaveRequests;
const pendingLeave = {
  id: leaveRequest.id,
  title: leaveRequest.title,
  date: leaveRequest.date,
  fullDate: leaveRequest.fullDateLabel,
  category: 'leave',
  details: [
    ['Request', leaveRequest.id],
    ['Status', leaveRequest.status],
    ['Requested hours', leaveRequest.summary],
  ],
};

const newYearsDay = {
  id: 'calendar-new-year',
  title: 'New Year’s Day',
  date: '2027-01-01',
  fullDate: 'Friday, 1 January 2027',
  category: 'holiday',
};

const day = (number, event) => ({ number, event });

export const calendarMonths = {
  '2026-12': {
    label: 'December 2026',
    agendaStart: { date: sampleLeaveBalance.date, label: '18 December 2026' },
    agenda: [yearEndBriefing, pendingLeave, christmasDay, rizalDay],
    weekends: sampleLongWeekends,
    weeks: [
      [null, null, day(1), day(2), day(3), day(4), day(5)],
      [day(6), day(7), day(8), day(9), day(10), day(11), day(12)],
      [day(13), day(14), day(15), day(16), day(17), day(18), day(19)],
      [day(20), day(21, yearEndBriefing), day(22), day(23, pendingLeave), day(24), day(25, christmasDay), day(26)],
      [day(27), day(28), day(29), day(30, rizalDay), day(31), null, null],
    ],
  },
  '2027-01': {
    label: 'January 2027',
    agendaStart: { date: newYearsDay.date, label: '1 January 2027' },
    agenda: [newYearsDay],
    weekends: [sampleLongWeekends[1]],
    weeks: [
      [null, null, null, null, null, day(1, newYearsDay), day(2)],
      [day(3), day(4), day(5), day(6), day(7), day(8), day(9)],
      [day(10), day(11), day(12), day(13), day(14), day(15), day(16)],
      [day(17), day(18), day(19), day(20), day(21), day(22), day(23)],
      [day(24), day(25), day(26), day(27), day(28), day(29), day(30)],
      [day(31), null, null, null, null, null, null],
    ],
  },
};
