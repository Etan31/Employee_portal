const PAGE_TITLES = {
  'my-dashboard': 'Dashboard',
  profile: 'My profile',
  employees: 'Employee directory',
  'org-view': 'Organization',
  'hr/lifecycle': 'Employee Lifecycle',
  'admin/accounts': 'Invitations & Accounts',
};

const route = (id, label, permission, extra = {}) => ({
  id, label, pageTitle: PAGE_TITLES[id] ?? label, route: `#/${id}`, icon: 'layout-dashboard', permissions: [permission], ...extra,
});

export const SHARED_ROUTES = [
  route('dashboard', 'Dashboard', 'dashboard.read', { home: 1, permissions: [], anyPermissions: ['dashboard.read','admin.workspace','hr.workspace','manager.workspace','support.workspace'] }),
  route('my-dashboard', 'My Dashboard', 'dashboard.read', { hidden: true }),
  route('task-box', 'Task Box', 'task.self', { icon: 'list-checks' }),
  route('profile', 'Profile', 'profile.self', { icon: 'user' }),
  route('time-management', 'Time management', 'time.self', { icon: 'clock' }),
  route('employees', 'Employees', 'directory.read', { icon: 'users' }),
  route('calendar', 'Calendar', 'calendar.read', { icon: 'calendar' }),
  route('hr-policies', 'HR Policies', 'policy.read', { icon: 'file-text' }),
  route('helpdesk', 'Helpdesk', 'ticket.self', { icon: 'message-square' }),
  route('org-view', 'Org View', 'org.read', { icon: 'network' }),
  route('settings', 'Settings', 'preferences.self', { icon: 'settings', hidden: true }),
];

export const WORKSPACES = [
  { id: 'admin', label: 'System Administration', permission: 'admin.workspace', home: 1,
    description: 'Manage account access and system configuration.',
    modules: [
      ['accounts', 'Accounts', 'account.read', 'users'],
      ['roles', 'Roles & Permissions', 'role.assign', 'key-round'],
      ['organization', 'Organization Configuration', 'org.configure', 'network'],
      ['feature-flags', 'Feature Flags', 'feature_flag.manage', 'flag'],
      ['integrations', 'Integrations', 'integration.manage', 'plug'],
      ['audit', 'Security Audit', 'audit.read_security', 'shield-check'],
      ['health', 'System Health', 'system.health', 'activity'],
      ['fallback-approvals', 'Fallback Leave Approvals', 'leave.approve_fallback', 'calendar-check'],
    ] },
  { id: 'hr', label: 'HR Administration', permission: 'hr.workspace', home: 2,
    description: 'People operations and employee records within your authorized scope.',
    modules: [
      ['employees', 'HR People Directory', 'employee.read_private', 'users'],
      ['employee-records', 'Employee Records', 'employee.read_private', 'contact'],
      ['attendance', 'Attendance', 'attendance.read_hr', 'clock'],
      ['lifecycle', 'Onboarding & Offboarding', 'employee.update_employment', 'git-branch'],
      ['leave-policies', 'Leave Policies', 'leave.policy.manage', 'book-open'],
      ['leave-adjustments', 'Leave Adjustments', 'leave.adjust', 'scale'],
      ['holidays', 'Holiday Calendar', 'holiday.manage', 'calendar'],
      ['policies', 'Policies & Acknowledgments', 'policy.publish', 'file-text'],
      ['requests', 'HR Requests', 'hr.request.read', 'inbox'],
      ['reports', 'HR Reports', 'hr.report.read', 'chart-column'],
    ] },
  { id: 'manager', label: 'Manager Workspace', permission: 'manager.workspace', home: 3,
    description: 'Team operations and approvals within your reporting scope.',
    modules: [
      ['team', 'Team Overview', 'team.read', 'users'],
      ['calendar', 'Team Calendar', 'team.read', 'calendar'],
      ['leave-approvals', 'Leave Approvals', 'leave.approve', 'calendar-check'],
      ['attendance-exceptions', 'Attendance Calendar', 'attendance.review', 'clock'],
      ['tasks', 'Team Tasks', 'task.assign_team', 'list-checks'],
      ['reports', 'Team Reports', 'team.report.read', 'chart-column'],
    ] },
  { id: 'support', label: 'Support Operations', permission: 'support.workspace', home: 4,
    description: 'Service requests and support operations for your assigned queues.',
    modules: [
      ['queues', 'Queue Inbox', 'ticket.triage', 'inbox'],
      ['my-tickets', 'My Assigned Tickets', 'ticket.assigned', 'message-square'],
      ['escalations', 'SLAs & Escalations', 'ticket.escalate', 'clock'],
      ['knowledge-base', 'Knowledge Base', 'knowledge.read', 'book-open'],
      ['reports', 'Queue Analytics', 'queue.report.read', 'chart-column'],
    ] },
];

const FEATURE_PATHS = {
  admin: { accounts: 'accounts', roles: 'roles-permissions', organization: 'organization-configuration', 'feature-flags': 'feature-flags', integrations: 'integrations', audit: 'security-audit', health: 'system-health', 'fallback-approvals': 'fallback-leave-approvals' },
  hr: { employees: 'people-administration', 'employee-records': 'employee-records', attendance: 'attendance-administration', lifecycle: 'employee-lifecycle', 'leave-policies': 'leave-policies', 'leave-adjustments': 'leave-adjustments', holidays: 'holiday-administration', policies: 'policy-administration', requests: 'people-requests', reports: 'people-reports' },
  manager: { team: 'team', calendar: 'team-calendar', 'leave-approvals': 'leave-approvals', 'attendance-exceptions': 'attendance-exceptions', tasks: 'team-tasks', reports: 'team-reports' },
  support: { queues: 'queues', 'my-tickets': 'assigned-tickets', escalations: 'escalations', 'knowledge-base': 'knowledge-base', reports: 'queue-analytics' },
};

export const ROUTES = [
  ...SHARED_ROUTES,
  ...WORKSPACES.flatMap((workspace) => [
    ...workspace.modules.map(([id, label, permission, icon = 'layout-dashboard']) => route(`${workspace.id}/${id}`, label, permission, {
      icon,
      route: `#/${FEATURE_PATHS[workspace.id][id]}`, workspace: workspace.id, hidden: true,
      permissions: [workspace.permission, permission],
    })),
  ]),
];
export const NAV_ITEMS = ROUTES.filter((item) => !item.hidden);
export const HIDDEN_ROUTES = ROUTES.filter((item) => item.hidden);
