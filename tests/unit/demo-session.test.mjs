import assert from 'node:assert/strict';
import { beforeEach, test, expect } from '@jest/globals';
import { DEMO_PERSONAS, seedDemoSession } from '../fixtures/demo/demoPersonas.js';
import { DEMO_SESSION_KEY, demoDirectory, readDemoSession, resetDemoSession, updateDemoProfile, updateDemoSession } from '../fixtures/demo/demoSession.js';

let entries;
beforeEach(() => {
  entries = new Map();
  globalThis.sessionStorage = {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
});

test('fictional personas have stable identities, valid managers and a designated fallback', () => {
  const seed = readDemoSession();
  expect(seed).toStrictEqual(seedDemoSession());
  assert.equal(new Set(seed.employees.map(row => row.id)).size, 6);
  for (const row of seed.employees) {
    assert.match(row.work_email, /@demo\.nexus\.invalid$/);
    assert.ok(seed.employees.some(person => person.id === row.fallback_approver_id));
    assert.ok(!row.manager_id || seed.employees.some(person => person.id === row.manager_id));
  }
  expect(demoDirectory('manager', true).map(row => row.id)).toStrictEqual([DEMO_PERSONAS.employee.employeeId]);
  assert.equal(demoDirectory('employee', true).length, 0);
});

test('directory projects work fields only, even when private fields exist in the source', () => {
  updateDemoSession(previous => ({ ...previous, employees: previous.employees.map(row => ({ ...row, phone: 'private', address: 'private', emergency_contact: 'private' })) }));
  for (const row of demoDirectory('employee')) {
    assert.equal(row.phone, undefined);
    assert.equal(row.address, undefined);
    assert.equal(row.emergency_contact, undefined);
    assert.equal(row.account_status, undefined);
    assert.equal(row.fallback_approver_id, undefined);
  }
});

test('profile updates and scoped app records persist across reads and persona switches; reset restores seeds', () => {
  updateDemoProfile('employee', 'demo-user-employee', { first_name: 'Maya Edited', last_name: 'Solis' });
  updateDemoProfile('manager', 'demo-user-manager', { first_name: 'Leon Edited' });
  updateDemoSession(previous => ({ ...previous, appData: { 'demo-emp-001': { notifications: [], tasks: [{ id: 'demo-task-001' }], leaveRequests: [] } } }));
  assert.equal(readDemoSession().profiles['demo-emp-001'].first_name, 'Maya Edited');
  assert.equal(readDemoSession().profiles['demo-emp-002'].first_name, 'Leon Edited');
  assert.equal(readDemoSession().appData['demo-emp-001'].tasks[0].id, 'demo-task-001');
  assert.equal(readDemoSession().appData['demo-emp-002'], undefined);
  assert.equal(demoDirectory('employee')[0].name, 'Maya Solis', 'display profile and employment record stay distinct');
  resetDemoSession();
  expect(readDemoSession()).toStrictEqual(seedDemoSession());
});

test('invalid identity, unsupported fields and blank profile edits fail without losing existing state', () => {
  const original = readDemoSession();
  assert.throws(() => updateDemoProfile('employee', 'demo-user-manager', { first_name: 'Invalid' }), /own demo/);
  assert.throws(() => updateDemoProfile('employee', 'demo-user-employee', { department: 'Invalid' }), /own demo/);
  assert.throws(() => updateDemoProfile('employee', 'demo-user-employee', { first_name: '   ' }), /1–100/);
  expect(readDemoSession()).toStrictEqual(original);
});

test('corrupt or incompatible session data fails closed until an explicit reset', () => {
  for (const invalid of ['{bad json', JSON.stringify({ version: 9 }), JSON.stringify({ ...seedDemoSession(), employees: [] })]) {
    entries.set(DEMO_SESSION_KEY, invalid);
    assert.throws(readDemoSession, /could not be read/);
    assert.equal(entries.get(DEMO_SESSION_KEY), invalid, 'never silently discard the session');
    resetDemoSession();
    expect(readDemoSession()).toStrictEqual(seedDemoSession());
  }
});

test('unavailable tab storage reports write failure and retains previously saved data', () => {
  const original = readDemoSession();
  globalThis.sessionStorage.setItem = () => { throw new Error('Quota exceeded'); };
  assert.throws(() => updateDemoProfile('employee', 'demo-user-employee', { first_name: 'Unsaved' }), /could not be saved/);
  expect(readDemoSession()).toStrictEqual(original);
  assert.throws(resetDemoSession, /could not be reset/);
});
