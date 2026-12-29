import { applyDemoOperation } from './demoOperations.js';
import { readDemoSession, updateDemoSession } from './demoSession.js';
import { selectDemo } from './demoSelectors.js';

export { subscribeDemoSession, demoSessionRevision, demoSessionSnapshot } from './demoSession.js';

export function readDemoEntities(persona, entity, options) {
  return selectDemo(readDemoSession(), persona, entity, options);
}

export function dispatchDemoOperation(persona, command) {
  let data;
  updateDemoSession(previous => {
    const transaction = applyDemoOperation(previous, persona, command);
    data = transaction.data;
    return transaction.state;
  });
  return data;
}

// Forms can retain their draft and render fieldErrors; no failed command is persisted.
export function executeDemoOperation(persona, command) {
  try { return { ok: true, data: dispatchDemoOperation(persona, command), error: null }; }
  catch (error) { return { ok: false, data: null, error: { code: error.code || 'storage', message: error.message, fieldErrors: error.fieldErrors || {} } }; }
}
