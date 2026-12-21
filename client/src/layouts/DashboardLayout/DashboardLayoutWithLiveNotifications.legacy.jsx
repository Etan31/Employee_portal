// Preserved pre-F05 shell. Never imported or mounted by the rendered application.
import { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { useWorkspace } from '../../hooks/workspace.hooks.js';
import { useModalDialog } from '../../hooks/useModalDialog.js';
import { WORKSPACES, ROUTES } from '../../data/nav.js';
import { canAccess, permittedItems } from '../../utils/access.js';
import { useAppData } from '../../hooks/appData.hooks.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import { LayoutDashboard, ListChecks, UserRound, Clock3, UsersRound, CalendarDays, FileText, MessageSquare, Network, PanelLeftClose, PanelLeftOpen, X, Menu, ChevronDown } from 'lucide-react';
import { SearchPreview } from './SearchPreview.jsx';
import { NexusLogo } from '../../components/NexusLogo/NexusLogo.jsx';
import { logError } from '../../utils/logger.js';
import './DashboardLayout.css';

const NAV_ICONS = { 'layout-dashboard': LayoutDashboard, 'list-checks': ListChecks, user: UserRound, clock: Clock3, users: UsersRound, calendar: CalendarDays, 'file-text': FileText, 'message-square': MessageSquare, network: Network };
const NAV_GROUPS = [
  { label: 'Overview', ids: ['dashboard'] },
  { label: 'My work', ids: ['task-box', 'time-management', 'calendar'] },
  { label: 'People & resources', ids: ['profile', 'employees', 'org-view', 'hr-policies', 'helpdesk'] },
];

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
  const { profile, user, signOut, permissions } = useAuth();
  const { ready, error: dataError, retry: retryData, notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useAppData();
  const { workspace, selected, selectWorkspace } = useWorkspace(permissions, activeRoute);
  const [expanded, setExpanded] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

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

  const mainRef = useRef(null);
  const showLabels = expanded || mobile;
  const availableWorkspaces = WORKSPACES.filter(item => permissions.includes(item.permission));
  const canViewEmployee = permissions.includes('dashboard.read');
  const allowedRoutes = permittedItems(ROUTES, permissions);
  const sidebarItems = permittedItems(navItems || [], permissions);
  const workspaceItems = allowedRoutes.filter(item => item.workspace === selected);
  const currentRoute = ROUTES.find(item => item.route === `#/${activeRoute}`);
  const currentWorkspace = WORKSPACES.find(item => item.id === currentRoute?.workspace);

  useEffect(() => {
    const viewport = window.matchMedia('(max-width: 900px)');
    const resize = () => setDrawerOpen(false);
    const navigate = () => {
      setDrawerOpen(false); setProfileOpen(false); setNotifyOpen(false); setSearchOpen(false);
      mainRef.current?.focus();
    };
    viewport.addEventListener('change', resize);
    window.addEventListener('hashchange', navigate);
    return () => { viewport.removeEventListener('change', resize); window.removeEventListener('hashchange', navigate); };
  }, []);

  useEffect(() => {
    function outside(event) {
      if (!dropdownRef.current?.contains(event.target)) setProfileOpen(false);
      if (!notifyRef.current?.contains(event.target)) setNotifyOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  useEffect(() => {
    function keyboard(event) {
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape') {
        if (profileOpen) { setProfileOpen(false); accountButtonRef.current?.focus(); }
        if (notifyOpen) { setNotifyOpen(false); notifyButtonRef.current?.focus(); }
      }
    }
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  }, [profileOpen, notifyOpen]);

  useEffect(() => {
    if (profileOpen) dropdownRef.current?.querySelector('[role="menuitem"]')?.focus();
  }, [profileOpen]);
  const closePopovers = () => { setProfileOpen(false); setNotifyOpen(false); setSearchOpen(false); };
  const navigateTo = route => {
    const target = ROUTES.find(item => item.route === route);
    if (!canAccess(target, permissions)) return;
    closePopovers(); setDrawerOpen(false);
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
  const navLink = item => {
    const NavIcon = NAV_ICONS[item.icon] || LayoutDashboard;
    return <li key={item.id} className="nx-sidebar__list-item"><a href={item.route}
    className={`nx-sidebar__item ${currentRoute?.id === item.id ? 'nx-sidebar__item--active' : ''}`}
    aria-current={currentRoute?.id === item.id ? 'page' : undefined} aria-label={!showLabels ? item.label : undefined}
    title={!showLabels ? item.label : undefined} onClick={event => { event.preventDefault(); navigateTo(item.route); }}>
    <NavIcon size={18} strokeWidth={1.8} aria-hidden="true" className="nx-sidebar__icon" />{showLabels && <span className="nx-sidebar__label">{item.label}</span>}
  </a></li>;
  };
  const navGroup = (label, items) => items.length > 0 && (showLabels
    ? <details key={`${label}-${activeRoute}`} className="nx-sidebar__group" open>
        <summary className={`nx-sidebar__group-heading ${items.some(item => item.id === currentRoute?.id) ? 'nx-sidebar__group-heading--active' : ''}`}>{label}<ChevronDown size={15} aria-hidden="true" /></summary>
        <ul className="nx-sidebar__list">{items.map(navLink)}</ul>
      </details>
    : <ul key={label} className="nx-sidebar__list" aria-label={label}>{items.map(navLink)}</ul>);

  return <div className={`nx-layout ${expanded ? 'nx-layout--expanded' : 'nx-layout--collapsed'}`}>
    <a className="nx-skip-link" href="#nx-main-content" onClick={event => { event.preventDefault(); mainRef.current?.focus(); }}>Skip to main content</a>
    <Sidebar ref={sidebarRef} id="nx-sidebar" className="nx-sidebar" aria-label={mobile ? 'Navigation menu' : 'Application sidebar'} onCancel={mobile ? event => { event.preventDefault(); setDrawerOpen(false); } : undefined}>
      <header className="nx-sidebar__top">
        <button className="nx-sidebar__apps-btn" type="button" onClick={() => mobile ? navigateTo('#/dashboard') : setExpanded(value => !value)} aria-label={mobile ? 'Open dashboard' : expanded ? 'Collapse menu' : 'Expand menu'} aria-expanded={mobile ? undefined : expanded}>
          {mobile ? <LayoutDashboard size={20} aria-hidden="true" /> : expanded ? <PanelLeftClose size={20} aria-hidden="true" /> : <PanelLeftOpen size={20} aria-hidden="true" />}{showLabels && <span className="nx-sidebar__apps-label">{mobile ? 'Dashboard' : 'Collapse sidebar'}</span>}
        </button>
        {mobile && <button type="button" className="nx-sidebar__drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu"><X size={20} aria-hidden="true" /></button>}
      </header>
      <nav className="nx-sidebar__nav" aria-label="Primary navigation">
        {NAV_GROUPS.map(group => navGroup(group.label, sidebarItems.filter(item => group.ids.includes(item.id))))}
        {navGroup('More', sidebarItems.filter(item => !NAV_GROUPS.some(group => group.ids.includes(item.id))))}
        {navGroup(workspace?.label || 'Workspace tools', workspaceItems)}
      </nav>
      {availableWorkspaces.length + Number(canViewEmployee) > 1 && <div className="nx-sidebar__section">
        {showLabels && <label htmlFor="nx-sidebar-workspace" className="nx-sidebar__section-label">Workspace</label>}
        <select id="nx-sidebar-workspace" className="nx-sidebar__select" value={selected} onChange={event => switchWorkspace(event.target.value)} aria-label="Sidebar workspace">
          {availableWorkspaces.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}{canViewEmployee && <option value="employee">Employee dashboard</option>}
        </select>
      </div>}
      <footer className="nx-sidebar__footer"><NexusLogo expanded={showLabels} /></footer>
    </Sidebar>
    <div className="nx-main-area">
      <header className="nx-header">
        {mobile && <button type="button" className="nx-header__menu-btn" onClick={() => { closePopovers(); setDrawerOpen(true); }} aria-label="Open menu" aria-controls="nx-sidebar" aria-expanded={mobileNavOpen}><Menu size={22} aria-hidden="true" /></button>}
        <SearchPreview permissions={permissions} open={searchOpen} onOpenChange={open => { setSearchOpen(open); if (open) { setProfileOpen(false); setNotifyOpen(false); } }} />
        <div className="nx-header__actions">
          {permissions.includes('notification.read') && <div className="nx-header__notify-container" ref={notifyRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setNotifyOpen(false); }}>
            <button type="button" ref={notifyButtonRef} className="nx-header__btn nx-header__btn--notify" onClick={() => { setNotifyOpen(value => !value); setProfileOpen(false); setSearchOpen(false); }} aria-label={`Notifications, ${unreadCount} unread`} aria-expanded={notifyOpen} aria-controls={notifyOpen ? 'nx-notifications' : undefined}>
              <Icon name="bell" size={20} />{unreadCount > 0 && <span className="nx-badge">{unreadCount}</span>}
            </button>
            {notifyOpen && <section id="nx-notifications" className="nx-notify-panel" aria-labelledby="nx-notification-title">
              <div className="nx-notify-panel__header"><h2 id="nx-notification-title">Notifications</h2>{ready && !dataError && unreadCount > 0 && <button type="button" className="nx-notify-panel__mark-all" onClick={() => markRead()}>Mark all read</button>}</div>
              <p className="nx-notify-panel__scope">Sample notifications. Read state lasts until refresh.</p>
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
            {profileOpen && <div className="nx-profile-dropdown"><div className="nx-profile-dropdown__header"><strong>{displayName}</strong><span>{profile?.email || user?.email}</span><span>Live account</span></div><div id="nx-account-menu" role="menu" aria-label="Account actions" onKeyDown={menuKeys}>
              {permissions.includes('profile.self') && <button type="button" role="menuitem" className="nx-profile-dropdown__item" onClick={() => navigateTo('#/profile')}><Icon name="user" size={16} />My Profile</button>}
              {permissions.includes('preferences.self') && <button type="button" role="menuitem" className="nx-profile-dropdown__item" onClick={() => navigateTo('#/settings')}><Icon name="settings" size={16} />Settings</button>}
              <button type="button" role="menuitem" className="nx-profile-dropdown__logout" disabled={signingOut} onClick={handleLogout}><Icon name="logout" size={16} />{signingOut ? 'Signing out…' : 'Logout'}</button>
            </div></div>}
          </div>
        </div>
      </header>
      <main ref={mainRef} id="nx-main-content" className="nx-content" tabIndex={-1} aria-label="Main content">
        <p className="nx-shell-breadcrumb">{currentWorkspace?.label || (activeRoute === 'dashboard' && workspace?.label) || 'Employee portal'} / {currentRoute?.label || 'Page unavailable'}</p>
        {actionNotice && <p className="nx-shell-feedback" role="status">{actionNotice}</p>}
        {actionError && <p className="nx-shell-feedback nx-shell-feedback--error" role="alert">{actionError}</p>}
        <div className="nx-dashboard-grid">{children}</div>
      </main>
    </div>
  </div>;
}

