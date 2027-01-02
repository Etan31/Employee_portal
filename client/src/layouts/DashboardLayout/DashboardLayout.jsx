import { useState, useRef, useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { useWorkspace } from '../../hooks/workspace.hooks.js';
import { useModalDialog } from '../../hooks/useModalDialog.js';
import { WORKSPACES, ROUTES } from '../../data/nav.js';
import { canAccess, permittedItems } from '../../utils/access.js';
import {
  LayoutDashboard, ListChecks, UserRound, Clock3, UsersRound, CalendarDays, FileText,
  MessageSquare, Network, PanelLeftClose, PanelLeftOpen, X, Menu, ChevronDown,
  ContactRound, GitBranch, BookOpen, Scale, Inbox, ChartColumn,
  KeyRound, Flag, Plug, ShieldCheck, Activity, CalendarCheck, Layers, Settings, LogOut,
} from 'lucide-react';
import { SearchPreview } from './SearchPreview.jsx';
import { NotificationPreview } from './NotificationPreview.jsx';
import { NexusLogo } from '../../components/NexusLogo/NexusLogo.jsx';
import { PageHeading } from '../../components/PageHeading/PageHeading.jsx';
import { UndoCountdownProvider } from '../../components/UndoBanner/UndoCountdownProvider.jsx';
import { logError } from '../../utils/logger.js';
import './DashboardLayout.css';

const NAV_ICONS = {
  'layout-dashboard': LayoutDashboard, 'list-checks': ListChecks, user: UserRound, clock: Clock3,
  users: UsersRound, calendar: CalendarDays, 'file-text': FileText, 'message-square': MessageSquare,
  network: Network, contact: ContactRound, 'git-branch': GitBranch, 'book-open': BookOpen,
  scale: Scale, inbox: Inbox, 'chart-column': ChartColumn,
  'key-round': KeyRound, flag: Flag, plug: Plug, 'shield-check': ShieldCheck,
  activity: Activity, 'calendar-check': CalendarCheck,
};
const NAV_GROUPS = [
  { label: 'Overview', ids: ['dashboard'] },
  { label: 'My work', ids: ['task-box', 'time-management', 'calendar'] },
  { label: 'People & resources', ids: ['profile', 'employees', 'org-view', 'hr-policies', 'helpdesk'] },
];

const mobileSnapshot = () => window.matchMedia('(max-width: 900px)').matches;
const subscribeMobile = listener => {
  const query = window.matchMedia('(max-width: 900px)');
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};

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
  const { workspace, selected, selectWorkspace } = useWorkspace(permissions, activeRoute);
  const [expanded, setExpanded] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [actionError, setActionError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const mobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, () => false);
  const mobileNavOpen = mobile && drawerOpen;
  const sidebarRef = useModalDialog(mobileNavOpen);
  const accountButtonRef = useRef(null);
  const dropdownRef = useRef(null);

  const mainRef = useRef(null);
  const dashboardWorkspace = activeRoute === 'dashboard' ? selected : null;
  const previousDashboardWorkspace = useRef(dashboardWorkspace);
  const focusAfterDrawer = useRef(false);
  const showLabels = expanded || mobile;
  const availableWorkspaces = WORKSPACES.filter(item => permissions.includes(item.permission));
  const canViewEmployee = permissions.includes('dashboard.read');
  const allowedRoutes = permittedItems(ROUTES, permissions);
  const sidebarItems = permittedItems(navItems || [], permissions);
  const workspaceItems = allowedRoutes.filter(item => item.workspace === selected);
  const dashboard = allowedRoutes.find(item => item.id === 'dashboard');
  const currentRoute = allowedRoutes.find(item => item.route === `#/${activeRoute}`);
  const currentNavItem = currentRoute?.id === 'my-dashboard' ? dashboard : currentRoute;
  const currentWorkspace = WORKSPACES.find(item => item.id === currentRoute?.workspace);
  const breadcrumbParent = currentWorkspace?.label ||
    (currentRoute?.id === 'dashboard' && workspace?.label) || 'Employee portal';

  useLayoutEffect(() => {
    const previous = previousDashboardWorkspace.current;
    previousDashboardWorkspace.current = dashboardWorkspace;
    if (previous && dashboardWorkspace && previous !== dashboardWorkspace) {
      mainRef.current?.scrollTo(0, 0);
    }
  }, [dashboardWorkspace]);

  // Direct links and dashboard shortcuts can land below the visible tool list.
  useEffect(() => {
    // Escape restores the menu trigger. Following a link should land on the page instead.
    if (!mobileNavOpen && focusAfterDrawer.current) {
      focusAfterDrawer.current = false;
      mainRef.current?.focus();
    }
    if (mobile && !mobileNavOpen) return;
    sidebarRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeRoute, mobile, mobileNavOpen, showLabels, sidebarRef]);

  useEffect(() => {
    const viewport = window.matchMedia('(max-width: 900px)');
    const resize = () => setDrawerOpen(false);
    const navigate = () => {
      setDrawerOpen(false); setProfileOpen(false); setNotifyOpen(false); setSearchOpen(false);
      mainRef.current?.scrollTo(0, 0);
      if (!mainRef.current?.contains(document.activeElement)) mainRef.current?.focus();
    };
    viewport.addEventListener('change', resize);
    window.addEventListener('hashchange', navigate);
    return () => { viewport.removeEventListener('change', resize); window.removeEventListener('hashchange', navigate); };
  }, []);

  useEffect(() => {
    function outside(event) {
      if (!dropdownRef.current?.contains(event.target)) setProfileOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  useEffect(() => {
    function keyboard(event) {
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape') {
        if (profileOpen) { setProfileOpen(false); accountButtonRef.current?.focus(); }
      }
    }
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  }, [profileOpen]);

  useEffect(() => {
    if (profileOpen) dropdownRef.current?.querySelector('[role="menuitem"]')?.focus();
  }, [profileOpen]);
  const closePopovers = () => { setProfileOpen(false); setNotifyOpen(false); setSearchOpen(false); };
  const navigateTo = route => {
    const target = ROUTES.find(item => item.route === route);
    if (!canAccess(target, permissions)) return;
    focusAfterDrawer.current = mobileNavOpen;
    closePopovers(); setDrawerOpen(false);
    window.location.assign(route);
    mainRef.current?.scrollTo(0, 0);
    if (!mobileNavOpen) mainRef.current?.focus();
  };
  const switchWorkspace = id => {
    try {
      selectWorkspace(id);
      setActionError('');
      if (activeRoute !== 'dashboard') navigateTo('#/dashboard');
      else if (mobileNavOpen) {
        focusAfterDrawer.current = true;
        setDrawerOpen(false);
      }
    } catch { setActionError('Workspace selection is not available yet. Please try again later.'); }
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
    const isCurrent = currentNavItem?.id === item.id;
    const destination = isCurrent ? currentRoute.route : item.route;
    return <li key={item.id} className="nx-sidebar__list-item"><a href={destination}
    className={`nx-sidebar__item ${isCurrent ? 'nx-sidebar__item--active' : ''}`}
    aria-current={isCurrent ? 'page' : undefined} aria-label={!showLabels ? item.label : undefined}
    title={!showLabels ? item.label : undefined} onClick={event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigateTo(destination);
    }}>
    <NavIcon size={18} strokeWidth={1.8} aria-hidden="true" className="nx-sidebar__icon" />{showLabels && <span className="nx-sidebar__label">{item.label}</span>}
  </a></li>;
  };
  const navGroup = (label, items) => items.length > 0 && (showLabels
    ? <details key={`${label}-${activeRoute}`} className="nx-sidebar__group" open>
        <summary className={`nx-sidebar__group-heading ${items.some(item => item.id === currentNavItem?.id) ? 'nx-sidebar__group-heading--active' : ''}`}>{label}<ChevronDown size={15} aria-hidden="true" /></summary>
        <ul className="nx-sidebar__list">{items.map(navLink)}</ul>
      </details>
    : <ul key={label} className="nx-sidebar__list" aria-label={label}>{items.map(navLink)}</ul>);

  return <div className={`nx-layout ${expanded ? 'nx-layout--expanded' : 'nx-layout--collapsed'}`}>
    <a className="nx-skip-link" href="#nx-main-content" onClick={event => { event.preventDefault(); mainRef.current?.focus(); }}>Skip to main content</a>
    <Sidebar ref={sidebarRef} id="nx-sidebar" className="nx-sidebar" aria-label={mobile ? 'Navigation menu' : 'Application sidebar'} onCancel={mobile ? event => { event.preventDefault(); setDrawerOpen(false); } : undefined}>
      <header className="nx-sidebar__top">
        {(!mobile || dashboard) && <button className="nx-sidebar__apps-btn" type="button" onClick={() => mobile ? navigateTo(dashboard.route) : setExpanded(value => !value)} aria-label={mobile ? 'Open dashboard' : expanded ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={mobile ? undefined : expanded}>
          {mobile ? <LayoutDashboard size={20} aria-hidden="true" /> : expanded ? <PanelLeftClose size={20} aria-hidden="true" /> : <PanelLeftOpen size={20} aria-hidden="true" />}{showLabels && <span className="nx-sidebar__apps-label">{mobile ? 'Dashboard' : 'Collapse sidebar'}</span>}
        </button>}
        {mobile && <button type="button" className="nx-sidebar__drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu"><X size={20} aria-hidden="true" /></button>}
      </header>
      <nav className="nx-sidebar__nav" aria-label="Primary navigation">
        {NAV_GROUPS.map(group => navGroup(group.label, sidebarItems.filter(item => group.ids.includes(item.id))))}
        {navGroup('More', sidebarItems.filter(item => !NAV_GROUPS.some(group => group.ids.includes(item.id))))}
        {navGroup(workspace?.label || 'Workspace tools', workspaceItems)}
      </nav>
      {availableWorkspaces.length + Number(canViewEmployee) > 1 && <div className="nx-sidebar__section">
        {showLabels ? <label htmlFor="nx-sidebar-workspace" className="nx-sidebar__section-label">Workspace</label> : <Layers size={20} aria-hidden="true" />}
        <select id="nx-sidebar-workspace" className="nx-sidebar__select" value={selected} onChange={event => switchWorkspace(event.target.value)} aria-label="Sidebar workspace"
          title={showLabels ? undefined : `Switch workspace (${workspace?.label ?? 'Employee dashboard'})`}>
          {availableWorkspaces.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}{canViewEmployee && <option value="employee">Employee dashboard</option>}
        </select>
      </div>}
      <footer className="nx-sidebar__footer">
        {dashboard ? <a href={dashboard.route} aria-label="Nexus dashboard" onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          navigateTo(dashboard.route);
        }}><NexusLogo expanded={showLabels} /></a> : <NexusLogo expanded={showLabels} />}
      </footer>
    </Sidebar>
    <div className="nx-main-area">
      <header className="nx-header">
        {mobile && <button type="button" className="nx-header__menu-btn" onClick={() => { closePopovers(); setDrawerOpen(true); }} aria-label="Open menu" aria-controls="nx-sidebar" aria-expanded={mobileNavOpen}><Menu size={22} aria-hidden="true" /></button>}
        <SearchPreview open={searchOpen} onOpenChange={open => { setSearchOpen(open); if (open) { setProfileOpen(false); setNotifyOpen(false); } }} />
        <div className="nx-header__actions">
          <NotificationPreview permissions={permissions} open={notifyOpen} onOpenChange={open => { setNotifyOpen(open); if (open) { setProfileOpen(false); setSearchOpen(false); } }} onNavigate={navigateTo} />
          <div className="nx-header__profile-container" ref={dropdownRef} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setProfileOpen(false); }}>
            <button type="button" ref={accountButtonRef} className="nx-header__avatar-btn" onClick={() => { setProfileOpen(value => !value); setNotifyOpen(false); setSearchOpen(false); }} aria-label="Account menu" aria-haspopup="menu" aria-expanded={profileOpen} aria-controls={profileOpen ? 'nx-account-menu' : undefined}><span className="nx-header__avatar">{userInitials}</span></button>
            {profileOpen && <div className="nx-profile-dropdown"><div className="nx-profile-dropdown__header"><strong>{displayName}</strong><span>{profile?.email || user?.email}</span><span>Live account</span></div><div id="nx-account-menu" role="menu" aria-label="Account actions" onKeyDown={menuKeys}>
              {permissions.includes('profile.self') && <button type="button" role="menuitem" tabIndex={-1} className="nx-profile-dropdown__item" onClick={() => navigateTo('#/profile')}><UserRound size={16} aria-hidden="true" />My Profile</button>}
              {permissions.includes('preferences.self') && <button type="button" role="menuitem" tabIndex={-1} className="nx-profile-dropdown__item" onClick={() => navigateTo('#/settings')}><Settings size={16} aria-hidden="true" />Settings</button>}
              <button type="button" role="menuitem" tabIndex={-1} className="nx-profile-dropdown__logout" disabled={signingOut} onClick={handleLogout}><LogOut size={16} aria-hidden="true" />{signingOut ? 'Signing out…' : 'Logout'}</button>
            </div></div>}
          </div>
        </div>
      </header>
      <UndoCountdownProvider profile={profile} allowed={permissions.includes('preferences.self')}>
        <main ref={mainRef} id="nx-main-content" className="nx-content" tabIndex={-1} aria-label="Main content">
          <span className="nx-sr-only" aria-live="polite" aria-atomic="true">
            {dashboardWorkspace && (workspace?.label || 'Employee dashboard')}
          </span>
          {currentRoute
            ? <PageHeading parent={breadcrumbParent} title={currentRoute.pageTitle} />
            : <p className="nx-shell-breadcrumb">Employee portal / Page unavailable</p>}
          {actionError && <p className="nx-shell-feedback nx-shell-feedback--error" role="alert">{actionError}</p>}
          <div className="nx-dashboard-grid">{children}</div>
        </main>
      </UndoCountdownProvider>
    </div>
  </div>;
}

