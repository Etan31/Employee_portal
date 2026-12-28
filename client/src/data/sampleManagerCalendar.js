import { calendarMonths } from './sampleCalendar.js';
import { approvedLeaveOn, team } from './sampleManager.js';

const holidays = Object.values(calendarMonths)
  .flatMap(month => month.weeks.flat())
  .map(day => day?.event)
  .filter(event => event?.category === 'holiday');

// Calendar dates are PHT civil dates. Use UTC arithmetic to keep the date
// unchanged across browser time zones and daylight saving transitions.
const rangeLabel = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' });
const agendaLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
});

export function shiftDate(isoDate, days) {
  const date = new Date(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function leaveLane(member, days) {
  const cells = [];
  for (const day of days) {
    const absence = day.absences.find(item => item.memberId === member.id);
    const previous = cells.at(-1);
    if (absence && previous?.absence.id === absence.id) previous.span += 1;
    else cells.push(absence ? { absence, span: 1 } : null);
  }
  return cells;
}

export function managerCalendarWeek(selectedDate) {
  const offset = (new Date(selectedDate).getUTCDay() + 6) % 7;
  const monday = shiftDate(selectedDate, -offset);
  const days = Array.from({ length: 5 }, (_, index) => {
    const date = shiftDate(monday, index);
    const value = new Date(date);
    return {
      date, number: value.getUTCDate(), weekday: weekday.format(value),
      label: agendaLabel.format(value), selected: date === selectedDate,
      absences: approvedLeaveOn(date), holiday: holidays.find(item => item.date === date),
    };
  });
  return {
    title: rangeLabel.formatRange(new Date(monday), new Date(days.at(-1).date)),
    days,
    lanes: Object.fromEntries(team.map(member => [member.id, leaveLane(member, days)])),
  };
}
