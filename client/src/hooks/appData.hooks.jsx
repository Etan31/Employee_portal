import { createContext, useContext, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { logError } from "../utils/logger.js";
import { useAuth } from './auth.hooks.jsx';
import { useNavigation } from './useNavigation.js';
import { ROUTES } from '../data/nav.js';
import { canAccess } from '../utils/access.js';
import { loadPortalPreview } from '../api/portalPreview.api.js';
import { demoSessionSnapshot, subscribeDemoSession, dispatchDemoOperation, executeDemoOperation, readDemoEntities } from '../data/demoStore.js';
import { legacyDemoAppData, legacyDemoTaskCommand, legacyDemoLeaveCommand } from '../data/demoPageAdapters.js';

/**
 * App-wide mutable data shared across pages: notifications (bell + settings),
 * tasks (TaskBox create), leave requests (TimeManagement form + Dashboard count).
 * Read-only page data stays in per-page useAsyncData calls.
 */
const AppDataContext = createContext(null);
const PreviewDataContext = createContext(null);

export const AppDataProvider = ({ children }) => {
  const { demoRole, user, permissions, accessError, loading } = useAuth();
  return demoRole ? <DemoAppDataProvider persona={demoRole}>{children}</DemoAppDataProvider>
    : <PreviewDataProvider key={JSON.stringify([user?.id, [...permissions].sort(), accessError, loading])}>
      <LiveAppDataProvider>{children}</LiveAppDataProvider>
    </PreviewDataProvider>;
};

function PreviewDataProvider({ children }) {
  const [state, setState] = useState({ status: 'idle', data: null, error: null });
  const request = useRef(null);
  const loaded = useRef(false);
  const generation = useRef(0);

  const load = useCallback((retry = false) => {
    if (request.current || (loaded.current && !retry)) return;
    const controller = new AbortController();
    const revision = ++generation.current;
    request.current = controller;
    setState({ status: 'loading', data: null, error: null });
    loadPortalPreview(controller.signal).then(data => {
      if (revision !== generation.current || controller.signal.aborted) return;
      loaded.current = true;
      setState({ status: 'ready', data, error: null });
    }).catch(error => {
      if (revision !== generation.current || controller.signal.aborted) return;
      logError('Preview data load failed:', error);
      loaded.current = false;
      setState({ status: 'error', data: null, error: 'Sample data could not be loaded. Please retry.' });
    }).finally(() => {
      if (request.current === controller) request.current = null;
    });
  }, []);

  useEffect(() => () => {
    generation.current++;
    request.current?.abort();
    request.current = null;
    loaded.current = false;
  }, []);

  return <PreviewDataContext.Provider value={{ ...state, load }}>{children}</PreviewDataContext.Provider>;
}

// Call from a protected route or control and supply its additional permission, if any.
// eslint-disable-next-line react-refresh/only-export-components
export function usePortalPreview(requiredPermission) {
  const context = useContext(PreviewDataContext);
  const { user, permissions, accessError, loading, demoRole } = useAuth();
  const { active } = useNavigation();
  const route = ROUTES.find(item => item.route === `#/${active}`);
  const allowed = Boolean(context && user && !demoRole && !loading && !accessError &&
    canAccess(route, permissions) && (!requiredPermission || permissions.includes(requiredPermission)));
  const load = context?.load;

  useEffect(() => {
    if (allowed) load();
  }, [allowed, load]);

  if (!context && !demoRole) throw new Error('usePortalPreview must be used within AppDataProvider');
  if (!allowed) return { status: 'denied', data: null, error: null, retry: () => {} };
  return { status: context.status, data: context.data, error: context.error, retry: () => load(true) };
}

function DemoAppDataProvider({ children, persona }) {
  const snapshot = useSyncExternalStore(subscribeDemoSession, demoSessionSnapshot, demoSessionSnapshot);
  const session = JSON.parse(snapshot);
  const records = legacyDemoAppData(session, persona);
  const [error, setError] = useState('');
  const change = (command, report = true) => {
    try {
      const result = dispatchDemoOperation(persona, command);
      setError('');
      return result;
    } catch (failure) { if (report) setError(failure.message); throw failure; }
  };
  return <AppDataContext.Provider value={{ ...records, ready: true,
    demo: {
      select: (entity, options) => readDemoEntities(persona, entity, options),
      execute: command => executeDemoOperation(persona, command),
    },
    unreadCount: records.notifications.filter(row => !row.is_read).length,
    markNotificationRead: id => change({ type: 'notification.read', payload: { id } }),
    markAllNotificationsRead: () => change({ type: 'notification.read' }),
    addTask: task => change(legacyDemoTaskCommand(session, persona, task), false),
    addLeaveRequest: request => change(legacyDemoLeaveCommand(session, request), false),
  }}>{error && <p role="alert">{error}</p>}{children}</AppDataContext.Provider>;
}

const LiveAppDataProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const retry = () => window.location.reload();

  useEffect(() => {
    let active = true;
    Promise.all([
      import("../data/notifications.js"),
      import("../data/tasks.js"),
      import("../data/timeManagement.js"),
    ])
      .then(([notif, taskMod, tm]) => {
        if (!active) return;
        setNotifications(notif.NOTIFICATIONS);
        setTasks(taskMod.TASKS);
        setLeaveRequests(tm.LEAVE_REQUESTS);
        setReady(true);
        setError(null);
      })
      .catch((error) => {
        logError("App data seed failed:", error);
        if (active) { setError('Sample app data could not be loaded.'); setReady(true); }
      });
    return () => {
      active = false;
    };
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }, []);

  const addTask = useCallback((task) => {
    setTasks((prev) => [task, ...prev]);
  }, []);

  const addLeaveRequest = useCallback((request) => {
    setLeaveRequests((prev) => [request, ...prev]);
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        ready,
        error,
        retry,
        notifications,
        unreadCount: notifications.filter((n) => !n.is_read).length,
        markNotificationRead,
        markAllNotificationsRead,
        tasks,
        addTask,
        leaveRequests,
        addLeaveRequest,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

// Context and its hook intentionally share this module.
// eslint-disable-next-line react-refresh/only-export-components
export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used within AppDataProvider");
  }
  return context;
};
