import { lazy, Suspense, useEffect } from "react";
import { useNavigation } from "./hooks/useNavigation.js";
import { useWorkspace } from "./hooks/workspace.hooks.js";
import { NAV_ITEMS, ROUTES } from "./data/nav.js";
import { DashboardLayout } from "./layouts/DashboardLayout/DashboardLayout.jsx";
import { Login } from "./pages/Login/Login.jsx";
import { NotFound } from "./pages/ErrorPage/ErrorPage.jsx";
import { useAuth } from "./hooks/auth.hooks.jsx";
import { canAccess, permittedItems } from './utils/access.js';
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute.jsx';
import { DashboardHome } from './pages/Workspace/DashboardHome.jsx';
import { AppDataProvider } from './hooks/appData.hooks.jsx';
import { AcceptInvitation } from './pages/Workspace/AcceptInvitation.jsx';

import "./styles/global.css";
import "../../design-system/nexus-employee-portal/tokens.css";

// Pages are lazy so each route ships as its own chunk. Login + ErrorPage stay
// eager: auth/error paths must not depend on a chunk fetch succeeding.
const EmployeeDashboard = lazy(() => import("./pages/Dashboard/EmployeeDashboard.jsx"));
const TaskBox = lazy(() => import("./pages/TaskBox/TaskBoxPreview.jsx"));
const Profile = lazy(() =>
  import("./pages/Profile/Profile.jsx").then((m) => ({ default: m.Profile })),
);
const Attendance = lazy(() => import("./pages/TimeManagement/AttendancePreview.jsx"));
const Organization = lazy(
  () => import("./pages/Organization/OrganizationPreview.jsx"),
);
const Calendar = lazy(() => import("./pages/Calendar/CalendarPreview.jsx"));
const Employees = lazy(() =>
  import("./pages/Employees/Employees.jsx").then((m) => ({
    default: m.Employees,
  })),
);
const HRPolicies = lazy(() => import("./pages/HRPolicies/HRPoliciesPreview.jsx"));
const Helpdesk = lazy(() => import("./pages/Helpdesk/HelpdeskPreview.jsx"));
const Settings = lazy(() => import("./pages/Settings/SettingsPreview.jsx"));
const PageStub = lazy(() =>
  import("./pages/PageStub/PageStub.jsx").then((m) => ({
    default: m.PageStub,
  })),
);
const TeamOverview = lazy(() => import("./pages/Manager/TeamOverview.jsx").then((m) => ({ default: m.TeamOverview })));
const TeamCalendar = lazy(() => import("./pages/Manager/TeamCalendar.jsx").then((m) => ({ default: m.TeamCalendar })));
const LeaveApprovals = lazy(() => import("./pages/Manager/LeaveApprovals.jsx").then((m) => ({ default: m.LeaveApprovals })));
const AttendanceExceptions = lazy(() => import("./pages/Manager/AttendanceExceptions.jsx").then((m) => ({ default: m.AttendanceExceptions })));
const TeamTasks = lazy(() => import("./pages/Manager/TeamTasks.jsx").then((m) => ({ default: m.TeamTasks })));
const TeamReports = lazy(() => import("./pages/Manager/TeamReports.jsx").then((m) => ({ default: m.TeamReports })));
const PeopleDirectory = lazy(() => import("./pages/HR/PeopleDirectory.jsx").then((m) => ({ default: m.PeopleDirectory })));
const WorkRecords = lazy(() => import("./pages/HR/WorkRecords.jsx").then((m) => ({ default: m.WorkRecords })));
const HRAttendance = lazy(() => import("./pages/HR/HRAttendance.jsx").then((m) => ({ default: m.HRAttendance })));
const EmployeeLifecycle = lazy(() => import("./pages/HR/EmployeeLifecycle.jsx").then((m) => ({ default: m.EmployeeLifecycle })));
const LeavePolicies = lazy(() => import("./pages/HR/LeavePolicies.jsx").then((m) => ({ default: m.LeavePolicies })));
const LeaveAdjustments = lazy(() => import("./pages/HR/LeaveAdjustments.jsx").then((m) => ({ default: m.LeaveAdjustments })));
const HolidayCalendar = lazy(() => import("./pages/HR/HolidayCalendar.jsx").then((m) => ({ default: m.HolidayCalendar })));
const PolicyAdministration = lazy(() => import("./pages/HR/PolicyAdministration.jsx").then((m) => ({ default: m.PolicyAdministration })));
const HRRequests = lazy(() => import("./pages/HR/HRRequests.jsx").then((m) => ({ default: m.HRRequests })));
const HRReports = lazy(() => import("./pages/HR/HRReports.jsx").then((m) => ({ default: m.HRReports })));
const QueueInbox = lazy(() => import("./pages/Support/QueueInbox.jsx").then((m) => ({ default: m.QueueInbox })));
const MyAssignedTickets = lazy(() => import("./pages/Support/MyAssignedTickets.jsx").then((m) => ({ default: m.MyAssignedTickets })));
const SlaEscalations = lazy(() => import("./pages/Support/SlaEscalations.jsx").then((m) => ({ default: m.SlaEscalations })));
const KnowledgeBase = lazy(() => import("./pages/Support/KnowledgeBase.jsx").then((m) => ({ default: m.KnowledgeBase })));
const QueueAnalytics = lazy(() => import("./pages/Support/QueueAnalytics.jsx").then((m) => ({ default: m.QueueAnalytics })));
const Accounts = lazy(() => import("./pages/Admin/Accounts.jsx").then((m) => ({ default: m.Accounts })));
const RolesPermissions = lazy(() => import("./pages/Admin/RolesPermissions.jsx").then((m) => ({ default: m.RolesPermissions })));
const OrganizationConfig = lazy(() => import("./pages/Admin/OrganizationConfig.jsx").then((m) => ({ default: m.OrganizationConfig })));
const FeatureFlags = lazy(() => import("./pages/Admin/FeatureFlags.jsx").then((m) => ({ default: m.FeatureFlags })));
const Integrations = lazy(() => import("./pages/Admin/Integrations.jsx").then((m) => ({ default: m.Integrations })));
const SecurityAudit = lazy(() => import("./pages/Admin/SecurityAudit.jsx").then((m) => ({ default: m.SecurityAudit })));
const SystemHealth = lazy(() => import("./pages/Admin/SystemHealth.jsx").then((m) => ({ default: m.SystemHealth })));
const FallbackLeaveApprovals = lazy(() => import("./pages/Admin/AdminPages.jsx").then((m) => ({ default: m.FallbackLeaveApprovals })));

const LAST_ROUTE_KEY = "nx:lastValidRoute";
const PREVIEW_WORKSPACES = ['manager', 'hr', 'support'];

const PAGE_COMPONENTS = {
  'my-dashboard': EmployeeDashboard,
  "task-box": TaskBox,
  profile: Profile,
  "time-management": Attendance,
  "org-view": Organization,
  calendar: Calendar,
  employees: Employees,
  "hr-policies": HRPolicies,
  helpdesk: Helpdesk,
  settings: Settings,
  "manager/team": TeamOverview,
  "manager/calendar": TeamCalendar,
  "manager/leave-approvals": LeaveApprovals,
  "manager/attendance-exceptions": AttendanceExceptions,
  "manager/tasks": TeamTasks,
  "manager/reports": TeamReports,
  "hr/employees": PeopleDirectory,
  "hr/employee-records": WorkRecords,
  "hr/attendance": HRAttendance,
  "hr/lifecycle": EmployeeLifecycle,
  "hr/leave-policies": LeavePolicies,
  "hr/leave-adjustments": LeaveAdjustments,
  "hr/holidays": HolidayCalendar,
  "hr/policies": PolicyAdministration,
  "hr/requests": HRRequests,
  "hr/reports": HRReports,
  "support/queues": QueueInbox,
  "support/my-tickets": MyAssignedTickets,
  "support/escalations": SlaEscalations,
  "support/knowledge-base": KnowledgeBase,
  "support/reports": QueueAnalytics,
  "admin/accounts": Accounts,
  "admin/roles": RolesPermissions,
  "admin/organization": OrganizationConfig,
  "admin/feature-flags": FeatureFlags,
  "admin/integrations": Integrations,
  "admin/audit": SecurityAudit,
  "admin/health": SystemHealth,
  "admin/fallback-approvals": FallbackLeaveApprovals,
};

export default function App() {
  const { active } = useNavigation();
  if (active === 'accept-invitation') return <AcceptInvitation />;
  return active === 'login'
    ? <ProtectedRoute publicOnly><Login /></ProtectedRoute>
    : <ProtectedRoute><ProtectedApplication active={active} /></ProtectedRoute>;
}

function ProtectedApplication({ active }) {
  const { user, permissions } = useAuth();
  const { selected } = useWorkspace(permissions);
  const permittedNav = permittedItems(NAV_ITEMS, permissions);
  const requestedItem = ROUTES.find(item => item.route === `#/${active}`);
  const isPermitted = canAccess(requestedItem, permissions);
  useEffect(() => {
    if (requestedItem && isPermitted) sessionStorage.setItem(LAST_ROUTE_KEY, active);
  }, [active, requestedItem, isPermitted]);

  const content = requestedItem ? <ProtectedRoute route={requestedItem}>
    <RouteContent item={requestedItem} />
  </ProtectedRoute> : <NotFound />;

  // Unconverted routes retain their existing provider and behavior.
  const usesStaticPreview = PREVIEW_WORKSPACES.includes(requestedItem?.workspace) ||
    (active === 'dashboard' && PREVIEW_WORKSPACES.includes(selected)) ||
    ['employees', 'org-view', 'time-management', 'calendar', 'task-box', 'helpdesk', 'hr-policies', 'settings'].includes(active);
  return <DashboardLayout activeRoute={active} navItems={permittedNav}>
    {usesStaticPreview ? content : <AppDataProvider key={user.id}>{content}</AppDataProvider>}
  </DashboardLayout>;
}

function RouteContent({ item }) {
  let content;
  if (item.id === 'dashboard') content = <DashboardHome employeeDashboard={<EmployeeDashboard />} />;
  else {
    const PageComponent = PAGE_COMPONENTS[item.id];
    content = PageComponent ? <PageComponent key={item.id} /> : <PageStub key={item.id} title={item.label} />;
  }
  return <Suspense fallback={<div className="nx-page-loading"><div className="nx-page-loading__spinner" /></div>}>{content}</Suspense>;
}
