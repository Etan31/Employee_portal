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

const monthLabel = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });

export function shiftDate(isoDate, days) {
  const date = new Date(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function calendarMonth(month) {
  const date = new Date(month + '-01');
  const start = date.getUTCDay();
  const length = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  const weeks = Array.from({ length: Math.ceil((start + length) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const number = week * 7 + weekday - start + 1;
      return number >= 1 && number <= length ? { number } : null;
    }),
  );
  return { label: monthLabel.format(date), weeks, agenda: [], weekends: [] };
}
