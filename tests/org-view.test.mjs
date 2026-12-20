import { test } from 'node:test';
import assert from 'node:assert/strict';
import { staffTree } from '../client/src/utils/staff-tree.js';
import { flattenOrgTree } from '../client/src/utils/orgData.js';
import { seedDemoSession } from '../client/src/data/demoPersonas.js';
import { applyDemoOperation } from '../client/src/data/demoOperations.js';
import { selectDemo } from '../client/src/data/demoSelectors.js';

const person = (id, manager_id = null) => ({ id, manager_id, name: id, position: 'Staff', unit: 'Operations' });

test('orphaned and cyclic reporting lines retain every person with a visible issue', () => {
  const tree = staffTree([person('root'), person('orphan', 'missing'), person('a', 'b'), person('b', 'a'), person('report', 'a'), person('self', 'self')]);
  const flattened = flattenOrgTree(tree);
  assert.deepEqual(new Set(flattened.map(row => row.key)), new Set(['root', 'orphan', 'a', 'b', 'report', 'self']));
  assert.equal(flattened.length, 6);
  assert.ok(tree.find(node => node.key === 'orphan').reportingIssue);
  assert.ok(tree.find(node => node.key === 'a').reportingIssue);
  assert.ok(tree.find(node => node.key === 'self').reportingIssue);
});

test('shared demo employment changes project into the hierarchy and invalid links are rejected', () => {
  const initial = seedDemoSession();
  const command = manager_id => ({ type: 'employment.update', payload: { employee_id: 'demo-emp-001', changes: { manager_id }, reason: 'Team change' } });
  const updated = applyDemoOperation(initial, 'manager', command('demo-emp-006')).state;
  const rows = selectDemo(updated, 'employee', 'employees', { scope: 'directory' });
  const tree = staffTree(rows.map(row => ({ ...row, position: row.job_title, unit: row.department })));
  const find = (nodes, id) => nodes.flatMap(node => [node, ...find(node.children, id)]).filter(node => node.key === id);
  assert.equal(find(tree, 'demo-emp-006')[0].children.some(node => node.key === 'demo-emp-001'), true);
  assert.throws(() => applyDemoOperation(initial, 'manager', command('demo-emp-001')), /cycle/i);
  assert.throws(() => applyDemoOperation(initial, 'manager', command('missing')));
  assert.equal(initial.employees.find(row => row.id === 'demo-emp-001').manager_id, 'demo-emp-002');
});
