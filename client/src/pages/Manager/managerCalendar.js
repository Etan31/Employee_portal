import { shiftDate } from '../../data/workspace/calendar.js';
import { approvedLeave as workspaceLeave, team as workspaceTeam } from '../../data/workspace/manager.js';
import { holidays as workspaceHolidays } from '../../data/workspace/time.js';

const rangeLabel = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' });
const agendaLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
});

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

export function managerCalendarWeek(selectedDate, { team = workspaceTeam, approvedLeave = workspaceLeave, holidays = workspaceHolidays } = {}) {
  const offset = (new Date(selectedDate).getUTCDay() + 6) % 7;
  const monday = shiftDate(selectedDate, -offset);
  const days = Array.from({ length: 5 }, (_, index) => {
    const date = shiftDate(monday, index);
    const value = new Date(date);
    return {
      date, number: value.getUTCDate(), weekday: weekday.format(value),
      label: agendaLabel.format(value), selected: date === selectedDate,
      absences: approvedLeave.filter(item => date >= item.start && date <= item.end), holiday: holidays.find(item => item.date === date),
    };
  });
  return {
    title: rangeLabel.formatRange(new Date(monday), new Date(days.at(-1).date)),
    days,
    lanes: Object.fromEntries(team.map(member => [member.id, leaveLane(member, days)])),
  };
}
