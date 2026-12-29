import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sampleAttendanceMonth, sampleAttendanceWeek } from '../../client/src/data/sampleAttendance.js';
import { attendanceTrend, exceptions, team } from '../../client/src/data/sampleManager.js';
import { managerAttendanceWeeks } from '../../client/src/data/sampleManagerAttendance.js';

const currentWeek = managerAttendanceWeeks.at(-1);

test('the calendar covers every sample workday once for every team member', () => {
  assert.deepEqual(managerAttendanceWeeks.flatMap(week => week.days.map(day => day.date)),
    sampleAttendanceMonth.days.map(day => day.date));
  for (const week of managerAttendanceWeeks) {
    assert.deepEqual(week.rows.map(row => row.member.id), team.map(member => member.id));
    for (const { records } of week.rows) {
      assert.deepEqual(records.map(record => record.date), week.days.map(day => day.date));
    }
  }
});

test('the current week matches dashboard coverage without flagging leave, away time or open shifts', () => {
  assert.deepEqual(currentWeek.days.map(day => day.date), sampleAttendanceWeek.days.map(day => day.date));
  const dailyCoverage = currentWeek.days.map((_, index) =>
    currentWeek.rows.filter(row => row.records[index].clockIn).length);
  assert.deepEqual(dailyCoverage, attendanceTrend.map(day => day.value));
  for (const { member, records } of currentWeek.rows) {
    const latest = records.at(-1);
    assert.equal(latest.status, member.status);
    assert.ok(!latest.clockOut && !latest.flagged);
  }
});

test('dashboard flags point to original punches and only the requested correction', () => {
  assert.equal(currentWeek.exceptionCount, exceptions.length);
  for (const exception of exceptions) {
    const row = currentWeek.rows.find(item => item.member.id === exception.memberId);
    const record = row.flags.find(item => item.date === exception.day);
    assert.equal(record.exceptionId, exception.id);
    assert.equal(record.status, exception.issue);
    assert.equal(record.clockIn, exception.clockIn);
    assert.equal(record.clockOut, exception.clockOut);
    assert.equal(record.correction?.id ?? null, exception.correctionId);
    assert.ok(currentWeek.flaggedDates.has(record.date));
  }
  const linked = currentWeek.rows.flatMap(row => row.flags).find(record => record.correction);
  assert.equal(linked.clockOut, '4:30 PM');
  assert.equal(linked.correction.proposedTime, '5:00 PM');
});
