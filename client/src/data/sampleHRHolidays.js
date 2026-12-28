import { sampleDecemberHolidays } from './sampleHolidays.js';

export const sampleHolidayYear = 2026;
export const sampleHolidayYearOptions = ['2025', '2026 (displayed)', '2027'];

export const sampleHolidayMonths = [
  { name: 'January', holidays: [
    { id: 'hr-holiday-jan', title: 'New Year office closure', date: '2026-01-02', dateLabel: 'Friday, 2 January 2026', paid: true },
  ] },
  { name: 'February', holidays: [] },
  { name: 'March', holidays: [
    { id: 'hr-holiday-mar', title: 'Company service day', date: '2026-03-13', dateLabel: 'Friday, 13 March 2026', paid: true },
  ] },
  { name: 'April', holidays: [] },
  { name: 'May', holidays: [
    { id: 'hr-holiday-may', title: 'Company Foundation Day', date: '2026-05-25', dateLabel: 'Monday, 25 May 2026', paid: true },
  ] },
  { name: 'June', holidays: [
    { id: 'hr-holiday-jun', title: 'Midyear office closure', date: '2026-06-26', dateLabel: 'Friday, 26 June 2026', paid: false },
  ] },
  { name: 'July', holidays: [] },
  { name: 'August', holidays: [
    { id: 'hr-holiday-aug', title: 'Employee appreciation day', date: '2026-08-14', dateLabel: 'Friday, 14 August 2026', paid: true },
  ] },
  { name: 'September', holidays: [] },
  { name: 'October', holidays: [
    { id: 'hr-holiday-oct', title: 'Office maintenance closure', date: '2026-10-16', dateLabel: 'Friday, 16 October 2026', paid: false },
  ] },
  { name: 'November', holidays: [
    { id: 'hr-holiday-nov', title: 'Company wellness day', date: '2026-11-13', dateLabel: 'Friday, 13 November 2026', paid: true },
  ] },
  { name: 'December', holidays: sampleDecemberHolidays },
];

const holidays = sampleHolidayMonths.flatMap(month => month.holidays);

export const sampleHolidayTotals = [
  { label: 'Total holidays', value: holidays.length },
  { label: 'Paid holidays', value: holidays.filter(holiday => holiday.paid).length },
  { label: 'Unpaid holidays', value: holidays.filter(holiday => !holiday.paid).length },
];

export const sampleProposedHoliday = {
  title: 'Year-end office closure', date: '2026-12-28', dateLabel: 'Monday, 28 December 2026', paid: true,
};
