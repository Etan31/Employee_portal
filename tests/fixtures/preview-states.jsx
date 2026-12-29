import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '../../client/src/components/ErrorBoundary/ErrorBoundary.jsx';
import { ROUTES } from '../../client/src/data/nav.js';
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
  E01: EmployeeDashboard,
  E02: ProfilePreview,
  E03: EmployeesPreview,
  E04: OrganizationPreview,
  E05: AttendancePreview,
  E06: AttendanceCorrections,
  E07: LeavePreview,
  E08: CalendarPreview,
  E09: TaskBoxView,
  E10: HelpdeskPreviewView,
  E11: HRPoliciesPreviewView,
  E12: SettingsPreview,
  M00: ManagerDashboard,
  M01: TeamOverview,
  M02: TeamCalendar,
  M03: LeaveApprovals,
  M04: AttendanceExceptions,
  M05: TeamTasks,
  M06: TeamReports,
  H00: HRDashboard,
  H01: PeopleDirectory,
  H02: WorkRecords,
  H03: HRAttendance,
  H04: EmployeeLifecycle,
  H05: LeavePolicies,
  H06: LeaveAdjustments,
  H07: HolidayCalendar,
  H08: PolicyAdministration,
  H09: HRRequests,
  H10: HRReports,
  S00: SupportDashboard,
  S01: QueueInbox,
  S02: MyAssignedTickets,
  S03: SlaEscalations,
  S04: KnowledgeBase,
  S05: QueueAnalytics,
  A00: AdminDashboard,
  A01: Accounts,
  A02: RolesPermissions,
  A03: OrganizationConfig,
  A04: FeatureFlags,
  A05: Integrations,
  A06: SecurityAudit,
  A07: SystemHealth,
  A08: FallbackLeaveApprovals,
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
      const Card = cards[id];
      return <section key={id} data-card={id}>
        <Card state={state} variant={state} permissions={permissions} account={{ name: 'Fixture user' }} />
      </section>;
    })}
  </main>;
}

createRoot(document.getElementById('root')).render(<AuthProvider><Examples /></AuthProvider>);
