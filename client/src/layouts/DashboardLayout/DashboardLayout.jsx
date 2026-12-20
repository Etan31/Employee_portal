import { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { useWorkspace } from '../../hooks/workspace.hooks.js';
import { useModalDialog } from '../../hooks/useModalDialog.js';
import { WORKSPACES, ROUTES } from '../../data/nav.js';
import { canAccess, permittedItems } from '../../utils/access.js';
import { DEMO_ROLES } from '../../data/demoAccess.js';
import { DEMO_PERSONAS } from '../../data/demoPersonas.js';
import { DEMO_ENABLED } from '../../data/demoMode.js';
import { useAppData } from '../../hooks/appData.hooks.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import { ConfirmDialog, DetailPanel } from '../../components/SharedUI.jsx';
import { NexusLogo } from '../../components/NexusLogo/NexusLogo.jsx';
import { logError } from '../../utils/logger.js';
import './DashboardLayout.css';

const NOTIFICATION_ICONS = { leave: 'calendar', task: 'list-checks', attendance: 'clock', recognition: 'award', system: 'bell' };
const mobileSnapshot = () => window.matchMedia('(max-width: 900px)').matches;
const subscribeMobile = listener => {
  const query = window.matchMedia('(max-width: 900px)');
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return 'Time unavailable';
  if (diff < 60000) return 'Just now';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
}

function menuKeys(event) {
  const items = [...event.currentTarget.querySelectorAll('[role="menuitem"]:not(:disabled)')];
  const index = items.indexOf(document.activeElement);
  let next;
  if (event.key === 'ArrowDown') next = (index + 1) % items.length;
  if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = items.length - 1;
  if (next !== undefined) { event.preventDefault(); items[next]?.focus(); }
}

export function DashboardLayout({ children, activeRoute, navItems }) {
  const { profile, user, signOut, permissions, demoRole, setDemoRole, resetDemo, demoNotice } = useAuth();
  const { demo, ready, error: dataError, retry: retryData, notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useAppData();
  const { workspace, selected, selectWorkspace } = useWorkspace(permissions, activeRoute);
  const [expanded, setExpanded] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [resetPending, setResetPending] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchIndex, setSearchIndex] = useState(-1);
  const [personId, setPersonId] = useState(null);
  const [livePeople, setLivePeople] = useState({ status: 'idle', rows: [] });
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const mobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, () => false);
  const mobileNavOpen = mobile && drawerOpen;
  const sidebarRef = useModalDialog(mobileNavOpen);
  const accountButtonRef = useRef(null);
  const notifyButtonRef = useRef(null);
  const dropdownRef = useRef(null);
  const notifyRef = useRef(null);
  const searchRef = useRef(null);
  const searchBoxRef = useRef(null);
  const mainRef = useRef(null);
  const resetButtonRef = useRef(null);
  const peopleRequest = useRef(0);
  const showLabels = expanded || mobile;
  const availableWorkspaces = WORKSPACES.filter(item => permissions.includes(item.permission));
  const canViewEmployee = permissions.includes('dashboard.read');
  const canDirectory = permissions.includes('directory.read');
  const allowedRoutes = permittedItems(ROUTES, permissions);
  const sidebarItems = permittedItems(navItems || [], permissions);
  const workspaceItems = allowedRoutes.filter(item => item.workspace === selected);
  const currentRoute = ROUTES.find(item => item.route === `#/${activeRoute}`);
  const currentWorkspace = WORKSPACES.find(item => item.id === currentRoute?.workspace);
  const demoPeople = demo && canDirectory ? demo.select('employees', { scope: 'directory' }) : [];
  const people = canDirectory ? (demo ? demoPeople : livePeople.rows) : [];
  const person = people.find(item => item.id === personId);
  const normalized = query.trim().toLowerCase();
  const pageResults = normalized ? allowedRoutes.filter(item => item.label.toLowerCase().includes(normalized)).slice(0, 6) : [];
  const peopleResults = normalized && canDirectory ? people.filter(item => `${item.name} ${item.position} ${item.department || item.unit || ''}`.toLowerCase().includes(normalized)).slice(0, 5) : [];
  const resultItems = [...pageResults.map(item => ({ ...item, kind: 'page' })), ...peopleResults.map(item => ({ ...item, kind: 'person' }))];
  const resultsVisible = searchOpen && Boolean(normalized);

  useEffect(() => () => { peopleRequest.current++; }, []);

  useEffect(() => {
    if (demoNotice) resetButtonRef.current?.focus();
  }, [demoNotice]);

  useEffect(() => {
    const viewport = window.matchMedia('(max-width: 900px)');
    const resize = () => setDrawerOpen(false);
    const navigate = () => {
      setDrawerOpen(false); setProfileOpen(false); setNotifyOpen(false); setSearchOpen(false); setQuery(''); setPersonId(null);
      mainRef.current?.focus();
    };
    viewport.addEventListener('change', resize);
    window.addEventListener('hashchange', navigate);
    return () => { viewport.removeEventListener('change', resize); window.removeEventListener('hashchange', navigate); };
  }, []);

  const loadPeople = async () => {
    if (demoRole || !canDirectory || livePeople.status === 'loading' || livePeople.status === 'ready') return;
    const request = ++peopleRequest.current;
    setLivePeople({ status: 'loading', rows: [] });
    try {
      const api = await import('../../api/staff.api.js');
      const rows = await api.getDirectory();
      if (request === peopleRequest.current) setLivePeople({ status: 'ready', rows });
    } catch (error) {
      logError('Employee search index failed:', error);
      if (request === peopleRequest.current) setLivePeople({ status: 'error', rows: [] });
    }
  };

  useEffect(() => {
    function outside(event) {
      if (!dropdownRef.current?.contains(event.target)) setProfileOpen(false);
      if (!notifyRef.current?.contains(event.target)) setNotifyOpen(false);
      if (!searchBoxRef.current?.contains(event.target)) setSearchOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  useEffect(() => {
    function keyboard(event) {
      if (document.querySelector('dialog[open]')) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); searchRef.current?.focus();
      }
      if (event.key === 'Escape') {
        if (profileOpen) { setProfileOpen(false); accountButtonRef.current?.focus(); }
        if (notifyOpen) { setNotifyOpen(false); notifyButtonRef.current?.focus(); }
        if (resultsVisible) { setSearchOpen(false); searchRef.current?.focus(); }
      }
    }
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  }, [profileOpen, notifyOpen, resultsVisible]);

  useEffect(() => {
    if (profileOpen) dropdownRef.current?.querySelector('[role="menuitem"]')?.focus();
  }, [profileOpen]);

  const closePopovers = () => { setProfileOpen(false); setNotifyOpen(false); setSearchOpen(false); };
  const navigateTo = route => {
    const target = ROUTES.find(item => item.route === route);
    if (!canAccess(target, permissions)) return;
    closePopovers(); setDrawerOpen(false); setQuery('');
    if (target.workspace) selectWorkspace(target.workspace);
    window.location.assign(route);
    mainRef.current?.focus();
  };
  const switchWorkspace = id => {
    try {
      selectWorkspace(id);
      setActionError('');
      if (activeRoute !== 'dashboard') navigateTo('#/dashboard');
    } catch { setActionError('Workspace selection is not available yet. Please try again later.'); }
  };
  const openResult = item => {
    if (item.kind === 'page') navigateTo(item.route);
    else { setSearchOpen(false); setPersonId(item.id); }
  };
  const searchKeys = event => {
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault(); setSearchOpen(true);
      setSearchIndex(index => resultItems.length ? (index < 0 ? (event.key === 'ArrowDown' ? 0 : resultItems.length - 1) : (index + (event.key === 'ArrowDown' ? 1 : -1) + resultItems.length) % resultItems.length) : -1);
    }
    if (event.key === 'Enter' && resultsVisible && resultItems.length) {
      event.preventDefault(); openResult(resultItems[searchIndex] || resultItems[0]);
    }
  };
  const markRead = id => {
    try {
      if (id) markNotificationRead(id); else markAllNotificationsRead();
      setActionError(''); setActionNotice(id ? 'Notification marked read.' : 'All your notifications marked read.');
    } catch (error) { setActionError(error.message || 'Notifications could not be updated. Try again.'); }
  };
  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try { await signOut(); }
    catch (error) { logError('Logout failed:', error); setActionError('Sign out failed. Your session is still open. Try again.'); setSigningOut(false); }
  };
  const userInitials = profile?.first_name ? `${profile.first_name[0]}${profile.last_name?.[0] || ''}`.toUpperCase() : user?.email?.[0]?.toUpperCase() || '??';
  const displayName = profile?.first_name ? `${profile.first_name} ${profile.last_name || ''}`.trim() : user?.email?.split('@')[0] || 'User';
  const Sidebar = mobile ? 'dialog' : 'aside';
  const navLink = item => <li key={item.id} className="nx-sidebar__list-item"><a href={item.route}
    className={`nx-sidebar__item ${currentRoute?.id === item.id ? 'nx-sidebar__item--active' : ''}`}
    aria-current={currentRoute?.id === item.id ? 'page' : undefined} aria-label={!showLabels ? item.label : undefined}
    title={!showLabels ? item.label : undefined} onClick={event => { event.preventDefault(); navigateTo(item.route); }}>
    <Icon name={item.icon} size={18} className="nx-sidebar__icon" />{showLabels && <span className="nx-sidebar__label">{item.label}</span>}
  </a></li>;

  return <div className={`nx-layout ${expanded ? 'nx-layout--expanded' : 'nx-layout--collapsed'}`}>
    <a className="nx-skip-link" href="#nx-main-content" onClick={event => { event.preventDefault(); mainRef.current?.focus(); }}>Skip to main content</a>
    <Sidebar ref={sidebarRef} id="nx-sidebar" className="nx-sidebar" aria-label={mobile ? 'Navigation menu' : 'Application sidebar'} onCancel={mobile ? event => { event.preventDefault(); setDrawerOpen(false); } : undefined}>
      <header className="nx-sidebar__top">
        <button className="nx-sidebar__apps-btn" type="button" onClick={() => mobile ? navigateTo('#/dashboard') : setExpanded(value => !value)} aria-label={mobile ? 'Open dashboard' : expanded ? 'Collapse menu' : 'Expand menu'} aria-expanded={mobile ? undefined : expanded}>
          <Icon name="apps" size={20} />{showLabels && <span className="nx-sidebar__apps-label">All Apps</span>}
        </button>
        {mobile && <button type="button" className="nx-sidebar__drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu"><Icon name="x" size={20} /></button>}
      </header>
      <nav className="nx-sidebar__nav" aria-label="Primary navigation"><ul className="nx-sidebar__list">{sidebarItems.map(navLink)}</ul>
        {workspaceItems.length > 0 && <><p className="nx-sidebar__section-label">{showLabels ? workspace?.label : 'Tools'}</p><ul className="nx-sidebar__list">{workspaceItems.map(navLink)}</ul></>}
      </nav>
      {availableWorkspaces.length + Number(canViewEmployee) > 1 && <div className="nx-sidebar__section">
        {showLabels && <label htmlFor="nx-sidebar-workspace" className="nx-sidebar__section-label">Workspace</label>}
        <select id="nx-sidebar-workspace" className="nx-sidebar__select" value={selected} onChange={event => switchWorkspace(event.target.value)} aria-label="Sidebar workspace">
          {availableWorkspaces.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}{canViewEmployee && <option value="employee">Employee dashboard</option>}
        </select>
      </div>}
      {DEMO_ENABLED && <div className="nx-sidebar__section">
        {showLabels && <label htmlFor="nx-demo-role" className="nx-sidebar__section-label">Demo persona</label>}
        <select id="nx-demo-role" className="nx-sidebar__select" value={demoRole || ''} aria-label="Demo role" onChange={event => setDemoRole(event.target.value || null)}>
          <option value="">Live auth</option>{Object.entries(DEMO_ROLES).map(([key, value]) => <option key={key} value={key}>{value.label} · {DEMO_PERSONAS[key].first} {DEMO_PERSONAS[key].last}</option>)}
        </select>
      </div>}
      <footer className="nx-sidebar__footer"><NexusLogo expanded={showLabels} /><span className="nx-sidebar__mode">{demoRole ? 'DEMO · Fictional' : 'Live mode'}</span></footer>
    </Sidebar>
    <div className="nx-main-area">
      <header className="nx-header">
        {mobile && <button type="button" className="nx-header__menu-btn" onClick={() => { closePopovers(); setDrawerOpen(true); }} aria-label="Open menu" aria-controls="nx-sidebar" aria-expanded={mobileNavOpen}><Icon name="menu" size={22} /></button>}
        <span className={`nx-header__mode ${demoRole ? 'nx-header__mode--demo' : ''}`}>{demoRole ? 'Demo mode' : 'Live mode'}</span>
        <div className="nx-header__search-container" ref={searchBoxRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }}>
          <Icon name="search" size={16} />
          <input ref={searchRef} className="nx-header__search" type="text" placeholder="Search pages and people" value={query}
            onChange={event => { setQuery(event.target.value); setSearchOpen(true); setSearchIndex(-1); }}
            onFocus={() => { setSearchOpen(true); setProfileOpen(false); setNotifyOpen(false); void loadPeople(); }} onKeyDown={searchKeys}
            role="combobox" aria-label="Search pages and people" aria-autocomplete="list" aria-expanded={resultsVisible} aria-controls={resultsVisible ? 'nx-search-options' : undefined}
            aria-activedescendant={resultsVisible && resultItems[searchIndex] ? `nx-search-option-${searchIndex}` : undefined} />
          <kbd className="nx-header__search-kbd">Ctrl K</kbd>
          {resultsVisible && <div className="nx-search-results"><p className="nx-search-results__label">{demoRole ? 'Permitted pages and fictional people' : 'Permitted pages and work directory'}</p>
            <ul id="nx-search-options" role="listbox" aria-label="Search results">{resultItems.map((item, index) => <li key={`${item.kind}-${item.id}`} id={`nx-search-option-${index}`} role="option" aria-selected={searchIndex === index}
              className={`nx-search-results__item ${searchIndex === index ? 'nx-search-results__item--selected' : ''}`} onPointerDown={event => event.preventDefault()} onClick={() => openResult(item)}>
              <Icon name={item.kind === 'page' ? item.icon : 'user'} size={16} /><span>{item.name || item.label}</span><span className="nx-search-results__meta">{item.kind === 'person' ? item.position : 'Page'}</span>
            </li>)}</ul>
            {!demoRole && canDirectory && livePeople.status === 'loading' && <p className="nx-search-results__feedback" role="status">Loading work directory…</p>}
            {!demoRole && canDirectory && livePeople.status === 'error' && <div className="nx-search-results__feedback" role="alert">People search could not be loaded. <button type="button" className="nx-table-details" onClick={loadPeople}>Retry people search</button></div>}
            {!resultItems.length && (demoRole || !canDirectory || livePeople.status === 'ready') && <p className="nx-search-results__feedback" role="status">No matches for “{query.trim()}”. Try a name or page title.</p>}
            <p className="nx-search-results__hint">Use arrow keys and Enter to open a result.</p>
          </div>}
        </div>
        <div className="nx-header__actions">
          {permissions.includes('notification.read') && <div className="nx-header__notify-container" ref={notifyRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setNotifyOpen(false); }}>
            <button type="button" ref={notifyButtonRef} className="nx-header__btn nx-header__btn--notify" onClick={() => { setNotifyOpen(value => !value); setProfileOpen(false); setSearchOpen(false); }} aria-label={`Notifications, ${unreadCount} unread`} aria-expanded={notifyOpen} aria-controls={notifyOpen ? 'nx-notifications' : undefined}>
              <Icon name="bell" size={20} />{unreadCount > 0 && <span className="nx-badge">{unreadCount}</span>}
            </button>
            {notifyOpen && <section id="nx-notifications" className="nx-notify-panel" aria-labelledby="nx-notification-title">
              <div className="nx-notify-panel__header"><h2 id="nx-notification-title">Notifications</h2>{ready && !dataError && unreadCount > 0 && <button type="button" className="nx-notify-panel__mark-all" onClick={() => markRead()}>Mark all read</button>}</div>
              <p className="nx-notify-panel__scope">{demoRole ? `Fictional notifications for ${displayName}. Read state is saved in this tab.` : 'Sample notifications. Read state lasts until refresh.'}</p>
              {!ready ? <p className="nx-notify-panel__empty" role="status">Loading notifications…</p> : dataError ? <div className="nx-notify-panel__empty" role="alert"><p>Notifications could not be loaded. Reload to retry the sample data.</p><button type="button" className="nx-table-details" onClick={retryData}>Reload sample data</button></div> : <div className="nx-notify-panel__list">
                {!notifications.length && <p className="nx-notify-panel__empty">No notifications for {displayName}.</p>}
                {notifications.map(n => <button type="button" key={n.id} className={`nx-notify-panel__item ${n.is_read ? '' : 'nx-notify-panel__item--unread'}`} onClick={() => markRead(n.id)} aria-label={`${n.title}, ${n.is_read ? 'read' : 'unread'}`}>
                  <span className="nx-notify-panel__icon"><Icon name={NOTIFICATION_ICONS[n.type] || 'bell'} size={16} /></span><span className="nx-notify-panel__body"><strong>{n.title}</strong><span>{n.message}</span><span className="nx-notify-panel__time">{timeAgo(n.created_at)} · {n.is_read ? 'Read' : 'Unread'}</span></span>
                </button>)}
              </div>}
              {permissions.includes('preferences.self') && <div className="nx-notify-panel__footer"><button type="button" className="nx-notify-panel__settings" onClick={() => navigateTo('#/settings')}>Notification settings</button></div>}
            </section>}
          </div>}
          <div className="nx-header__profile-container" ref={dropdownRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setProfileOpen(false); }}>
            <button type="button" ref={accountButtonRef} className="nx-header__avatar-btn" onClick={() => { setProfileOpen(value => !value); setNotifyOpen(false); setSearchOpen(false); }} aria-label="Account menu" aria-haspopup="menu" aria-expanded={profileOpen} aria-controls={profileOpen ? 'nx-account-menu' : undefined}><span className="nx-header__avatar">{userInitials}</span></button>
            {profileOpen && <div className="nx-profile-dropdown"><div className="nx-profile-dropdown__header"><strong>{displayName}</strong><span>{profile?.email || user?.email}</span><span>{demoRole ? 'Fictional demo persona' : 'Live account'}</span></div><div id="nx-account-menu" role="menu" aria-label="Account actions" onKeyDown={menuKeys}>
              {permissions.includes('profile.self') && <button type="button" role="menuitem" className="nx-profile-dropdown__item" onClick={() => navigateTo('#/profile')}><Icon name="user" size={16} />My Profile</button>}
              {permissions.includes('preferences.self') && <button type="button" role="menuitem" className="nx-profile-dropdown__item" onClick={() => navigateTo('#/settings')}><Icon name="settings" size={16} />Settings</button>}
              <button type="button" role="menuitem" className="nx-profile-dropdown__logout" disabled={signingOut} onClick={handleLogout}><Icon name="logout" size={16} />{signingOut ? 'Signing out…' : demoRole ? 'Exit demo' : 'Logout'}</button>
            </div></div>}
          </div>
        </div>
      </header>
      <main ref={mainRef} id="nx-main-content" className="nx-content" tabIndex={-1} aria-label="Main content">
        <p className="nx-shell-breadcrumb">{currentWorkspace?.label || (activeRoute === 'dashboard' && workspace?.label) || 'Employee portal'} / {currentRoute?.label || 'Page unavailable'}</p>
        {demoRole && <section className="nx-demo-session" aria-label="Isolated demo session"><div><strong>Demo mode · Fictional records</strong><p>{displayName} · {user.employee_id}. Shared changes survive refresh and persona changes in this tab. Closing the tab ends the session. Access is a workflow simulation.</p></div><div className="nx-demo-session__actions"><button type="button" ref={resetButtonRef} onClick={() => setResetPending(true)}>Reset demo</button><button type="button" onClick={() => setDemoRole(null)}>Exit demo</button></div></section>}
        {(demoNotice || actionNotice) && <p className="nx-shell-feedback" role="status">{actionNotice || demoNotice}</p>}
        {actionError && <p className="nx-shell-feedback nx-shell-feedback--error" role="alert">{actionError}</p>}
        <div className="nx-dashboard-grid">{children}</div>
      </main>
    </div>
    <ConfirmDialog open={resetPending} title="Reset fictional demo records?" description="Restore the seed records and preferences for every persona in this tab. This clears demo changes. Live records are unaffected." confirmLabel="Confirm demo reset" onCancel={() => setResetPending(false)} onConfirm={() => { resetDemo(); setResetPending(false); }} />
    <DetailPanel open={Boolean(person)} title={person?.name || 'Employee'} onClose={() => { setPersonId(null); searchRef.current?.focus(); }}>
      {person && <><p className="nx-demo-banner">{demoRole ? 'Fictional employee · ' : 'Work directory · '}{person.id}</p><dl className="nx-search-person"><dt>Job title</dt><dd>{person.position}</dd><dt>Department</dt><dd>{person.department || person.unit || 'Not assigned'}</dd><dt>Manager</dt><dd>{person.manager_name || 'Not assigned'}</dd><dt>Work email</dt><dd>{person.work_email || person.email || 'Not provided'}</dd></dl><button type="button" className="nx-btn nx-btn--secondary" onClick={() => { setPersonId(null); navigateTo('#/employees'); }}>Open employee directory</button></>}
    </DetailPanel>
  </div>;
}
