import { DEMO_PERSONAS, seedDemoSession } from './demoPersonas.js';
import { demoTimestamp, requireDemo, validateDemoEntities } from './demoContracts.js';
import { legacyDemoLeaveCommand, legacyDemoTaskCommand } from './demoPageAdapters.js';
import { applyDemoOperation } from './demoOperations.js';

export function upgradeDemoSession(value) {
  if (value?.version !== 1 || value.contracts_version !== undefined) return value;
  const seed = seedDemoSession();
  let next = { ...seed, ...value, employees: value.employees?.map(row => ({ ...row,
    department_id: seed.departments.find(dept => dept.name === row.department)?.id,
  })) };
  validateDemoEntities(next);
  const idMap = {};
  for (const [employeeId, bucket] of Object.entries(value.appData || {})) {
    const persona = Object.keys(DEMO_PERSONAS).find(key => DEMO_PERSONAS[key].employeeId === employeeId);
    requireDemo(persona && bucket && Object.keys(bucket).every(field => ['tasks', 'notifications', 'leaveRequests'].includes(field)), 'invalid_session', 'Legacy demo workflows need an explicit reset: unknown persona or fields.');
    for (const field of ['tasks', 'notifications', 'leaveRequests']) {
      requireDemo(bucket[field] === undefined || Array.isArray(bucket[field]), 'invalid_session', 'Legacy demo workflows need an explicit reset: invalid collection.');
    }
    requireDemo(!bucket.notifications?.length, 'invalid_session', 'Legacy demo workflows need an explicit reset: unmapped notifications.');
    for (const task of bucket.tasks || []) {
      requireDemo(task.status === 'OPEN' && (!task.employeeId || task.employeeId === employeeId), 'invalid_session', 'Legacy demo workflows need an explicit reset: unmapped task state or owner.');
      const transaction = applyDemoOperation(next, persona, legacyDemoTaskCommand(next, persona, task), task.createdDate ? demoTimestamp(task.createdDate) : undefined);
      next = transaction.state;
      idMap[`${employeeId}:${task.id}`] = transaction.data.id;
    }
    for (const request of bucket.leaveRequests || []) {
      requireDemo(request.status === 'pending' && (!request.employeeId || request.employeeId === employeeId), 'invalid_session', 'Legacy demo workflows need an explicit reset: unmapped leave state or owner.');
      const transaction = applyDemoOperation(next, persona, legacyDemoLeaveCommand(next, request));
      next = transaction.state;
      idMap[`${employeeId}:${request.id}`] = transaction.data.id;
    }
  }
  return { ...next, appData: {}, legacy_id_map: idMap };
}
