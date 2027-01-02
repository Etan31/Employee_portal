import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '../../client/src/components/ErrorBoundary/ErrorBoundary.jsx';
import { PageHeading } from '../../client/src/components/PageHeading/PageHeading.jsx';
import { ROUTES, WORKSPACES } from '../../client/src/data/nav.js';
import { AuthProvider, useAuth } from '../../client/src/hooks/auth.hooks.jsx';
import { useNavigation } from '../../client/src/hooks/useNavigation.js';
import { canAccess } from '../../client/src/utils/access.js';
import { SearchPreviewPanel } from '../../client/src/layouts/DashboardLayout/SearchPreview.jsx';
import { NotificationPreviewPanel } from '../../client/src/layouts/DashboardLayout/NotificationPreview.jsx';
import { ErrorPage } from '../../client/src/pages/ErrorPage/ErrorPage.jsx';
import EmployeeDashboard from '../../client/src/pages/Dashboard/EmployeeDashboard.jsx';
import { ProfilePreview } from '../../client/src/pages/Profile/ProfilePreview.jsx';
import { EmployeesPreview } from '../../client/src/pages/Employees/EmployeesPreview.jsx';
import { OrganizationPreview } from '../../client/src/pages/Organization/OrganizationPreview.jsx';
import AttendancePreview from '../../client/src/pages/TimeManagement/AttendancePreview.jsx';
import AttendanceCorrections from '../../client/src/pages/TimeManagement/AttendanceCorrections.jsx';
import LeavePreview from '../../client/src/pages/TimeManagement/LeavePreview.jsx';
import { CalendarPreview } from '../../client/src/pages/Calendar/CalendarPreview.jsx';
import { TaskBoxView } from '../../client/src/pages/TaskBox/TaskBoxPreview.jsx';
import { HelpdeskPreviewView } from '../../client/src/pages/Helpdesk/HelpdeskPreview.jsx';
import { HRPoliciesPreviewView } from '../../client/src/pages/HRPolicies/HRPoliciesPreview.jsx';
import SettingsPreview from '../../client/src/pages/Settings/SettingsPreview.jsx';
import { ManagerDashboard } from '../../client/src/pages/Manager/ManagerDashboard.jsx';
import { TeamOverview } from '../../client/src/pages/Manager/TeamOverview.jsx';
import { TeamCalendar } from '../../client/src/pages/Manager/TeamCalendar.jsx';
import { LeaveApprovals } from '../../client/src/pages/Manager/LeaveApprovals.jsx';
import { AttendanceExceptions } from '../../client/src/pages/Manager/AttendanceExceptions.jsx';
import { TeamTasks } from '../../client/src/pages/Manager/TeamTasks.jsx';
import { TeamReports } from '../../client/src/pages/Manager/TeamReports.jsx';
import { HRDashboard } from '../../client/src/pages/HR/HRDashboard.jsx';
import { PeopleDirectory } from '../../client/src/pages/HR/PeopleDirectory.jsx';
import { WorkRecords } from '../../client/src/pages/HR/WorkRecords.jsx';
import { HRAttendance } from '../../client/src/pages/HR/HRAttendance.jsx';
import { EmployeeLifecycle } from '../../client/src/pages/HR/EmployeeLifecycle.jsx';
import { LeavePolicies } from '../../client/src/pages/HR/LeavePolicies.jsx';
import { LeaveAdjustments } from '../../client/src/pages/HR/LeaveAdjustments.jsx';
import { HolidayCalendar } from '../../client/src/pages/HR/HolidayCalendar.jsx';
import { PolicyAdministration } from '../../client/src/pages/HR/PolicyAdministration.jsx';
import { HRRequests } from '../../client/src/pages/HR/HRRequests.jsx';
import { HRReports } from '../../client/src/pages/HR/HRReports.jsx';
import { SupportDashboard } from '../../client/src/pages/Support/SupportDashboard.jsx';
import { QueueInbox } from '../../client/src/pages/Support/QueueInbox.jsx';
import { MyAssignedTickets } from '../../client/src/pages/Support/MyAssignedTickets.jsx';
import { SlaEscalations } from '../../client/src/pages/Support/SlaEscalations.jsx';
import { KnowledgeBase } from '../../client/src/pages/Support/KnowledgeBase.jsx';
import { QueueAnalytics } from '../../client/src/pages/Support/QueueAnalytics.jsx';
import { AdminDashboard } from '../../client/src/pages/Admin/AdminDashboard.jsx';
import { Accounts } from '../../client/src/pages/Admin/Accounts.jsx';
import { RolesPermissions } from '../../client/src/pages/Admin/RolesPermissions.jsx';
import { OrganizationConfig } from '../../client/src/pages/Admin/OrganizationConfig.jsx';
import { FeatureFlags } from '../../client/src/pages/Admin/FeatureFlags.jsx';
import { Integrations } from '../../client/src/pages/Admin/Integrations.jsx';
import { SecurityAudit } from '../../client/src/pages/Admin/SecurityAudit.jsx';
import { SystemHealth } from '../../client/src/pages/Admin/SystemHealth.jsx';
import { FallbackLeaveApprovals } from '../../client/src/pages/Admin/FallbackLeaveApprovals.jsx';
import '../../client/src/styles/global.css';
import '../../client/src/layouts/DashboardLayout/DashboardLayout.css';
import '../../design-system/nexus-employee-portal/tokens.css';

// Isolated examples only. The application does not read these hashes or expose a state switch.
const cards = {
  E01: [EmployeeDashboard, 'dashboard'],
  E02: [ProfilePreview, 'profile'],
  E03: [EmployeesPreview, 'employees'],
  E04: [OrganizationPreview, 'org-view'],
  E05: [AttendancePreview, 'time-management'],
  E06: [AttendanceCorrections],
  E07: [LeavePreview],
  E08: [CalendarPreview, 'calendar'],
  E09: [TaskBoxView, 'task-box'],
  E10: [HelpdeskPreviewView, 'helpdesk'],
  E11: [HRPoliciesPreviewView, 'hr-policies'],
  E12: [SettingsPreview, 'settings'],
  M00: [ManagerDashboard, 'dashboard', 'manager'],
  M01: [TeamOverview, 'manager/team'],
  M02: [TeamCalendar, 'manager/calendar'],
  M03: [LeaveApprovals, 'manager/leave-approvals'],
  M04: [AttendanceExceptions, 'manager/attendance-exceptions'],
  M05: [TeamTasks, 'manager/tasks'],
  M06: [TeamReports, 'manager/reports'],
  H00: [HRDashboard, 'dashboard', 'hr'],
  H01: [PeopleDirectory, 'hr/employees'],
  H02: [WorkRecords, 'hr/employee-records'],
  H03: [HRAttendance, 'hr/attendance'],
  H04: [EmployeeLifecycle, 'hr/lifecycle'],
  H05: [LeavePolicies, 'hr/leave-policies'],
  H06: [LeaveAdjustments, 'hr/leave-adjustments'],
  H07: [HolidayCalendar, 'hr/holidays'],
  H08: [PolicyAdministration, 'hr/policies'],
  H09: [HRRequests, 'hr/requests'],
  H10: [HRReports, 'hr/reports'],
  S00: [SupportDashboard, 'dashboard', 'support'],
  S01: [QueueInbox, 'support/queues'],
  S02: [MyAssignedTickets, 'support/my-tickets'],
  S03: [SlaEscalations, 'support/escalations'],
  S04: [KnowledgeBase, 'support/knowledge-base'],
  S05: [QueueAnalytics, 'support/reports'],
  A00: [AdminDashboard, 'dashboard', 'admin'],
  A01: [Accounts, 'admin/accounts'],
  A02: [RolesPermissions, 'admin/roles'],
  A03: [OrganizationConfig, 'admin/organization'],
  A04: [FeatureFlags, 'admin/feature-flags'],
  A05: [Integrations, 'admin/integrations'],
  A06: [SecurityAudit, 'admin/audit'],
  A07: [SystemHealth, 'admin/health'],
  A08: [FallbackLeaveApprovals, 'admin/fallback-approvals'],
};

const panels = { F04: SearchPreviewPanel, F05: NotificationPreviewPanel };
const searches = ['E03', 'E09', 'E11', 'M01', 'S01', 'S04'];

function RenderFailure() {
  throw new Error('Intentional render failure in an isolated example');
}

function Examples() {
  const { active } = useNavigation();
  const { loading, user, permissions } = useAuth();
  if (loading) return null;
  if (!user || !permissions.includes('notification.read') || !ROUTES.every(route => canAccess(route, permissions))) {
    return <p role="alert">This fixture requires the browser test session.</p>;
  }
  const [group, state] = active.split('/');
  if (group === 'crash') return <ErrorBoundary><RenderFailure /></ErrorBoundary>;
  if (group === 'status') return <ErrorPage code={Number(state)} standalone />;
  const Panel = panels[group];
  if (Panel) return <div data-example={active}><Panel permissions={permissions} variant={state} /></div>;

  const ids = state === 'no-results' ? searches : Object.keys(cards);
  return <main data-example={active}>
    {ids.map(id => {
      const [Card, routeId, dashboardWorkspace] = cards[id];
      const route = ROUTES.find(item => item.id === routeId);
      const workspace = WORKSPACES.find(item => item.id === (dashboardWorkspace ?? route?.workspace));
      return <section key={id} data-card={id}>
        {route && <PageHeading parent={workspace?.label ?? 'Employee portal'} title={route.pageTitle} />}
        <Card state={state} variant={state} permissions={permissions} account={{ name: 'Fixture user' }} />
      </section>;
    })}
  </main>;
}

createRoot(document.getElementById('root')).render(<AuthProvider><Examples /></AuthProvider>);
