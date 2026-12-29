import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { ROUTES, WORKSPACES } from '../data/nav.js';
import { authorizedWorkspace, canAccess } from '../utils/access.js';

const eventName = 'nx:workspace-change';
const snapshot = () => {
  try { return sessionStorage.getItem('nx:workspace'); }
  catch { return null; }
};
const subscribe = listener => {
  window.addEventListener(eventName, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener('storage', listener);
  };
};

export function useWorkspace(permissions, activeRoute) {
  const preferred = useSyncExternalStore(subscribe, snapshot, () => null);
  const route = ROUTES.find(item => item.route === `#/${activeRoute}` && canAccess(item, permissions));
  const routeWorkspace = route?.workspace;
  // The Employee shortcut applies to this page while keeping the dashboard preference for Back.
  const routePreference = route?.id === 'my-dashboard' ? 'employee' : routeWorkspace;
  const workspace = authorizedWorkspace(WORKSPACES, permissions, routePreference || preferred);
  const selected = workspace?.id || 'employee';
  const selectWorkspace = useCallback(id => {
    if (id === 'employee' ? !permissions.includes('dashboard.read') :
      !WORKSPACES.some(item => item.id === id && permissions.includes(item.permission))) return;
    sessionStorage.setItem('nx:workspace', id);
    window.dispatchEvent(new Event(eventName));
  }, [permissions]);
  useEffect(() => {
    if (!routeWorkspace) return;
    try { selectWorkspace(routeWorkspace); }
    catch { /* The route is still usable when a tab preference cannot be stored. */ }
  }, [routeWorkspace, selectWorkspace]);
  return { workspace, selected, selectWorkspace };
}
