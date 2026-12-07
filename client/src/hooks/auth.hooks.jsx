import { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { supabase, pauseLiveAuth, resumeLiveAuth } from '../lib/supabaseClient.js';
import { loginUser, logoutUser, getAccessContext } from '../api/auth.api.js';
import { logError } from '../utils/logger.js';
import { resolveAccessContext } from '../../../shared/authorization.js';
import { DEMO_ROLES, createDemoAccess } from '../data/demoAccess.js';
import { activeDemoRole, selectDemoRole, DEMO_ENABLED } from '../data/demoMode.js';
import { readDemoSession, resetDemoSession } from '../data/demoSession.js';

const AuthContext = createContext(null);
const emptyAccess = { profile: null, roles: [], permissions: [] };

export const AuthProvider = ({ children }) => {
  const [demoRole, setDemoRoleState] = useState(activeDemoRole);
  const [demoRevision, setDemoRevision] = useState(0);
  const [demoResetRevision, setDemoResetRevision] = useState(0);
  const [demoActionError, setDemoActionError] = useState('');
  const [demoNotice, setDemoNotice] = useState('');
  const demoState = useMemo(() => {
    if (!demoRole) return null;
    try { return { ...createDemoAccess(demoRole), loading: false, accessError: null }; }
    catch (error) { return { user: null, ...emptyAccess, loading: false, demoError: error.message }; }
  // The revision refreshes persisted profile changes and resets.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoRole, demoRevision]);
  const [state, setState] = useState({ user: null, ...emptyAccess, loading: true, accessError: null });
  const generation = useRef(0);
  const currentId = useRef(null);

  const resolveSession = useCallback(async (session, background = false) => {
    if (activeDemoRole()) return;
    const revision = ++generation.current;
    const user = session?.user ?? null;
    const sameUser = currentId.current === user?.id;
    if (sessionStorage.getItem('nx:identity') !== (user?.id || null)) {
      sessionStorage.removeItem('nx:lastValidRoute');
      sessionStorage.removeItem('nx:workspace');
      if (user) sessionStorage.setItem('nx:identity', user.id);
      else sessionStorage.removeItem('nx:identity');
    }
    currentId.current = user?.id ?? null;
    if (!background || !sameUser) setState({ user, ...emptyAccess, loading: Boolean(user), accessError: null });
    if (!user) return;
    try {
      const access = await getAccessContext();
      if (revision !== generation.current) return;
      const resolved = resolveAccessContext(access, user.id);
      if (access.onboarding === true) window.location.hash = '#/accept-invitation';
      setState({ user, ...(resolved || emptyAccess), loading: false, accessError: resolved ? null : 403 });
    } catch (error) {
      if (revision !== generation.current) return;
      logError('Access resolution failed:', error);
      setState({ user, ...emptyAccess, loading: false, accessError: error.code === '42501' ? 403 : 503 });
    }
  }, []);

  useEffect(() => {
    if (demoRole) return;
    resumeLiveAuth();
    let disposed = false;
    let eventReceived = false;
    // Do not await Supabase calls inside its auth event callback (auth lock).
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      eventReceived = true;
      const eventRevision = ++generation.current;
      if (!disposed && !activeDemoRole() && currentId.current !== session?.user?.id) {
        setState({ user: session?.user ?? null, ...emptyAccess, loading: Boolean(session?.user), accessError: null });
      }
      // Leave the Supabase auth lock before requesting the access RPC.
      window.setTimeout(() => {
        if (!disposed && !activeDemoRole() && eventRevision === generation.current) void resolveSession(session, true);
      }, 0);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (disposed || eventReceived || activeDemoRole()) return;
      if (error) setState({ user: null, ...emptyAccess, loading: false, accessError: 503 });
      else void resolveSession(data.session);
    }).catch(() => {
      if (!disposed && !eventReceived && !activeDemoRole()) setState({ user: null, ...emptyAccess, loading: false, accessError: 503 });
    });
    const refresh = async () => {
      if (activeDemoRole()) return;
      const revision = generation.current;
      try {
        const { data, error } = await supabase.auth.getSession();
        if (disposed || revision !== generation.current) return;
        if (error) setState(previous => ({ ...previous, ...emptyAccess, loading: false, accessError: 503 }));
        else void resolveSession(data.session, true);
      } catch {
        if (!disposed && revision === generation.current) setState(previous => ({ ...previous, ...emptyAccess, loading: false, accessError: 503 }));
      }
    };
    window.addEventListener('focus', refresh);
    const timer = window.setInterval(refresh, 60000);
    return () => {
      disposed = true;
      // This is an async request generation counter, not a DOM ref.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      generation.current++;
      subscription.unsubscribe();
      window.removeEventListener('focus', refresh);
      window.clearInterval(timer);
    };
  }, [resolveSession, demoRole]);

  const refreshProfile = useCallback(async () => {
    if (activeDemoRole()) { setDemoRevision(value => value + 1); return; }
    const revision = generation.current;
    try {
      const { data, error } = await supabase.auth.getSession();
      if (revision !== generation.current) return;
      if (error) throw error;
      await resolveSession(data.session, true);
    } catch {
      if (revision === generation.current) setState(previous => ({ ...previous, ...emptyAccess, loading: false, accessError: 503 }));
    }
  }, [resolveSession]);
  const signIn = useCallback((email, password) => loginUser({ email, password }), []);
  const signOut = useCallback(async () => {
    await logoutUser();
    sessionStorage.removeItem('nx:returnTo');
    await resolveSession(null);
  }, [resolveSession]);
  const setDemoRole = useCallback((key) => {
    if (!DEMO_ENABLED) return;
    if (key && !Object.hasOwn(DEMO_ROLES, key)) return;
    try {
      if (key) {
        readDemoSession();
      }
      selectDemoRole(key);
      if (key) pauseLiveAuth();
      generation.current++;
      for (const storageKey of ['nx:returnTo', 'nx:lastValidRoute', 'nx:workspace', 'nx:identity']) sessionStorage.removeItem(storageKey);
      setState({ user: null, ...emptyAccess, loading: true, accessError: null });
      setDemoActionError('');
      setDemoNotice('');
      setDemoRoleState(key || null);
      window.location.hash = key ? '#/dashboard' : '#/login';
    } catch (error) {
      setDemoActionError(error.message || 'Demo mode could not be changed. Enable tab storage and retry.');
    }
  }, []);
  const resetDemo = useCallback(() => {
    if (!DEMO_ENABLED) return;
    try {
      resetDemoSession();
      setDemoRevision(value => value + 1);
      setDemoResetRevision(value => value + 1);
      setDemoActionError('');
      setDemoNotice('Demo reset. All fictional records were restored for this tab.');
      for (const key of ['nx:demoBannerDismissed', 'nx:workspace', 'nx:lastValidRoute', 'nx:returnTo']) sessionStorage.removeItem(key);
    } catch (error) { setDemoActionError(error.message); }
  }, []);
  const demoSignOut = useCallback(async () => { setDemoRole(null); }, [setDemoRole]);

  const resolvedState = demoState || state;
  const role = resolvedState.roles?.map((item) => item.name).join(', ') || 'No assigned role';

  return <AuthContext.Provider value={{ ...resolvedState, role, signIn, signOut: demoRole ? demoSignOut : signOut, refreshProfile,
    isAdmin: resolvedState.permissions.includes('role.assign'), isManager: resolvedState.permissions.includes('manager.workspace'),
    demoRole, setDemoRole, resetDemo, demoResetRevision, demoNotice, demoError: demoActionError || demoState?.demoError,
  }}>{children}</AuthContext.Provider>;
};

// Context and its hook intentionally share this module.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
