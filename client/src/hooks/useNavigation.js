import { useSyncExternalStore } from 'react';
import { parseDestination } from '../utils/access.js';

const selectionChange = 'nx:selection-change';

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange);
  window.addEventListener(selectionChange, onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener(selectionChange, onChange);
  };
}

const navigate = route => { window.location.hash = route; };

// A new visit resets the page, including when opening a second record on the
// same route. Dismissing a record edits the current visit and keeps its DOM.
let snapshot;
function getSnapshot() {
  const hash = window.location.hash || '#/login';
  if (snapshot?.hash !== hash) {
    const destination = parseDestination(hash.replace(/^#\//, ''));
    snapshot = { hash, ...destination, pageKey: (snapshot?.pageKey ?? 0) + 1 };
  }
  return snapshot;
}

export function dismissRecord(itemId, section) {
  const { hash, selection, pageKey } = getSnapshot();
  if (!itemId || selection !== `?item=${itemId}`) return;

  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query);
  params.delete('item');
  if (section) params.set('section', section);
  window.history.replaceState(window.history.state, '', params.size ? `${path}?${params}` : path);
  // replaceState emits no hashchange. Notify the guards without triggering
  // the shell's navigation scroll and focus reset.
  snapshot = { ...getSnapshot(), pageKey };
  window.dispatchEvent(new Event(selectionChange));
}

export function useNavigation() {
  const { active, selection, pageKey } = useSyncExternalStore(subscribe, getSnapshot);
  return { active, selection, pageKey, navigate };
}
