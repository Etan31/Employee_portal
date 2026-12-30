import assert from 'node:assert/strict';
import { test } from 'node:test';
import { managerCalendarWeek, shiftDate } from '../../client/src/data/sampleManagerCalendar.js';

test('any date opens the Monday–Friday workweek, including weekends and leap years', () => {
  const week = managerCalendarWeek('2028-02-29');
  assert.deepEqual(week.days.map(day => day.date), [
    '2028-02-28', '2028-02-29', '2028-03-01', '2028-03-02', '2028-03-03',
  ]);
  assert.equal(week.days.find(day => day.selected).date, '2028-02-29');
  assert.equal(managerCalendarWeek('2028-03-05').title, week.title);
  assert.ok(week.days.every(day => !day.absences.length && !day.holiday));
  assert.equal(shiftDate('2028-02-29', 7), '2028-03-07');
  assert.equal(shiftDate('2028-03-07', -7), '2028-02-29');
});

test('the agenda and merged leave cells agree for overlapping approved requests', () => {
  const week = managerCalendarWeek('2026-12-22');
  assert.deepEqual(week.days.map(day => day.absences.length), [1, 2, 2, 0, 0]);
  assert.equal(week.days[4].holiday.title, 'Christmas Day');
  for (const [memberId, lane] of Object.entries(week.lanes)) {
    const occupied = lane.flatMap(cell => Array(cell?.span ?? 1).fill(cell?.absence.id));
    const agenda = week.days.map(day => day.absences.find(item => item.memberId === memberId)?.id);
    assert.deepEqual(occupied, agenda);
  }
});

test('holiday records and labels follow the date across the year boundary', () => {
  const week = managerCalendarWeek('2027-01-01');
  assert.match(week.title, /28 December 2026.+1 January 2027/);
  assert.equal(week.days[2].holiday.title, 'Rizal Day');
  assert.equal(week.days[4].holiday.title, 'New Year’s Day');
  assert.match(week.days[4].label, /Friday.*1 January/);
});
