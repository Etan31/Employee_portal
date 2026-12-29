import { useSyncExternalStore } from 'react';
import { parseDestination } from '../utils/access.js';

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const currentHash = () => window.location.hash || '#/login';
const navigate = route => { window.location.hash = route; };

export function useNavigation() {
  const hash = useSyncExternalStore(subscribe, currentHash);
  return { ...parseDestination(hash.replace(/^#\//, '')), navigate };
}
