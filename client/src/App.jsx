import { lazy, Suspense, useEffect } from "react";
import { useNavigation } from "./hooks/useNavigation.js";
import { NAV_ITEMS, ROUTES } from "./data/nav.js";
import { DashboardLayout } from "./layouts/DashboardLayout/DashboardLayout.jsx";
import { Login } from "./pages/Login/Login.jsx";
import { NotFound } from "./pages/ErrorPage/ErrorPage.jsx";
import { useAuth } from "./hooks/auth.hooks.jsx";
import { canAccess, permittedItems } from './utils/access.js';
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute.jsx';
import { DashboardHome } from './pages/Workspace/DashboardHome.jsx';
import { RoleAdministration, AccessAudit } from './pages/Workspace/RoleAdministration.jsx';
import { AppDataProvider } from './hooks/appData.hooks.jsx';
import { StaffAdministration } from './pages/Workspace/StaffAdministration.jsx';
import { AcceptInvitation } from './pages/Workspace/AcceptInvitation.jsx';

import "./styles/global.css";
import "../../design-system/nexus-employee-portal/tokens.css";

// Pages are lazy so each route ships as its own chunk. Login + ErrorPage stay
// eager: auth/error paths must not depend on a chunk fetch succeeding.
const Dashboard = lazy(() =>
  import("./pages/Dashboard/Dashboard.jsx").then((m) => ({
    default: m.Dashboard,
  })),
);
const TaskBox = lazy(() =>
  import("./pages/TaskBox/TaskBox.jsx").then((m) => ({ default: m.TaskBox })),
);
const Profile = lazy(() =>
  import("./pages/Profile/Profile.jsx").then((m) => ({ default: m.Profile })),
);
const TimeManagement = lazy(() =>
  import("./pages/TimeManagement/TimeManagement.jsx").then((m) => ({
    default: m.TimeManagement,
  })),
);
const Organization = lazy(
  () => import("./pages/Organization/Organization.jsx"),
);
const Calendar = lazy(() =>
  import("./pages/Calendar/Calendar.jsx").then((m) => ({
    default: m.Calendar,
  })),
);
const Employees = lazy(() =>
  import("./pages/Employees/Employees.jsx").then((m) => ({
    default: m.Employees,
  })),
);
const HRPolicies = lazy(() =>
  import("./pages/HRPolicies/HRPolicies.jsx").then((m) => ({
    default: m.HRPolicies,
  })),
);
const Helpdesk = lazy(() =>
  import("./pages/Helpdesk/Helpdesk.jsx").then((m) => ({
    default: m.Helpdesk,
  })),
);
const Settings = lazy(() =>
  import("./pages/Settings/Settings.jsx").then((m) => ({
    default: m.Settings,
  })),
);
const PageStub = lazy(() =>
  import("./pages/PageStub/PageStub.jsx").then((m) => ({
    default: m.PageStub,
  })),
);
const TeamOverview = lazy(() => import("./pages/Manager/ManagerPages.jsx").then((m) => ({ default: m.TeamOverview })));
const TeamCalendar = lazy(() => import("./pages/Manager/ManagerPages.jsx").then((m) => ({ default: m.TeamCalendar })));
const LeaveApprovals = lazy(() => import("./pages/Manager/ManagerPages.jsx").then((m) => ({ default: m.LeaveApprovals })));
const AttendanceExceptions = lazy(() => import("./pages/Manager/ManagerPages.jsx").then((m) => ({ default: m.AttendanceExceptions })));
const TeamTasks = lazy(() => import("./pages/Manager/ManagerPages.jsx").then((m) => ({ default: m.TeamTasks })));
const TeamReports = lazy(() => import("./pages/Manager/ManagerPages.jsx").then((m) => ({ default: m.TeamReports })));
const HrPeopleDirectory = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.HrPeopleDirectory })));
const EmployeeRecords = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.EmployeeRecords })));
const HrAttendance = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.HrAttendance })));
const EmployeeLifecycle = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.EmployeeLifecycle })));
const LeavePolicies = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.LeavePolicies })));
const LeaveAdjustments = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.LeaveAdjustments })));
const HolidayCalendarHr = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.HolidayCalendarHr })));
const PolicyAdministration = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.PolicyAdministration })));
const HrRequests = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.HrRequests })));
const HrReports = lazy(() => import("./pages/HR/HRPages.jsx").then((m) => ({ default: m.HrReports })));
const QueueInbox = lazy(() => import("./pages/Support/SupportPages.jsx").then((m) => ({ default: m.QueueInbox })));
const MyAssignedTickets = lazy(() => import("./pages/Support/SupportPages.jsx").then((m) => ({ default: m.MyAssignedTickets })));
const SlaEscalations = lazy(() => import("./pages/Support/SupportPages.jsx").then((m) => ({ default: m.SlaEscalations })));
const KnowledgeBase = lazy(() => import("./pages/Support/SupportPages.jsx").then((m) => ({ default: m.KnowledgeBase })));
const QueueAnalytics = lazy(() => import("./pages/Support/SupportPages.jsx").then((m) => ({ default: m.QueueAnalytics })));
const OrganizationConfig = lazy(() => import("./pages/Admin/AdminPages.jsx").then((m) => ({ default: m.OrganizationConfig })));
const FeatureFlags = lazy(() => import("./pages/Admin/AdminPages.jsx").then((m) => ({ default: m.FeatureFlags })));
const Integrations = lazy(() => import("./pages/Admin/AdminPages.jsx").then((m) => ({ default: m.Integrations })));
const SystemHealth = lazy(() => import("./pages/Admin/AdminPages.jsx").then((m) => ({ default: m.SystemHealth })));
const FallbackLeaveApprovals = lazy(() => import("./pages/Admin/AdminPages.jsx").then((m) => ({ default: m.FallbackLeaveApprovals })));

const LAST_ROUTE_KEY = "nx:lastValidRoute";

const PAGE_COMPONENTS = {
  'my-dashboard': Dashboard,
  "task-box": TaskBox,
  profile: Profile,
  "time-management": TimeManagement,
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
  "hr/employees": HrPeopleDirectory,
  "hr/employee-records": EmployeeRecords,
  "hr/attendance": HrAttendance,
  "hr/lifecycle": EmployeeLifecycle,
  "hr/leave-policies": LeavePolicies,
  "hr/leave-adjustments": LeaveAdjustments,
  "hr/holidays": HolidayCalendarHr,
  "hr/policies": PolicyAdministration,
  "hr/requests": HrRequests,
  "hr/reports": HrReports,
  "support/queues": QueueInbox,
  "support/my-tickets": MyAssignedTickets,
  "support/escalations": SlaEscalations,
  "support/knowledge-base": KnowledgeBase,
  "support/reports": QueueAnalytics,
  "admin/organization": OrganizationConfig,
  "admin/feature-flags": FeatureFlags,
  "admin/integrations": Integrations,
  "admin/health": SystemHealth,
  "admin/fallback-approvals": FallbackLeaveApprovals,
};

export default function App() {
  const { active } = useNavigation();
  const { demoError, resetDemo, setDemoRole } = useAuth();
  if (demoError) return <main className="nx-workspace nx-onboarding">
    <h1 className="nx-h1">Demo session unavailable</h1><p role="alert">{demoError}</p>
    <div className="nx-workspace__actions"><button className="nx-workspace__button" onClick={resetDemo}>Reset demo</button>
      <button className="nx-workspace__button" onClick={() => setDemoRole(null)}>Return to live sign in</button></div>
  </main>;
  if (active === 'accept-invitation') return <AcceptInvitation />;
  return active === 'login'
    ? <ProtectedRoute publicOnly><Login /></ProtectedRoute>
    : <ProtectedRoute><ProtectedApplication active={active} /></ProtectedRoute>;
}

function ProtectedApplication({ active }) {
  const { user, permissions, demoRole, demoResetRevision } = useAuth();
  const permittedNav = permittedItems(NAV_ITEMS, permissions);
  const requestedItem = ROUTES.find(item => item.route === `#/${active}`);
  const isPermitted = canAccess(requestedItem, permissions);
  useEffect(() => {
    if (requestedItem && isPermitted) sessionStorage.setItem(LAST_ROUTE_KEY, active);
  }, [active, requestedItem, isPermitted]);

  return <AppDataProvider key={demoRole ? `demo-${user.id}-${demoResetRevision}` : user.id}>
    <DashboardLayout activeRoute={active} navItems={permittedNav}>
      {requestedItem ? <ProtectedRoute route={requestedItem}>
        <RouteContent item={requestedItem} />
      </ProtectedRoute> : <NotFound />}
    </DashboardLayout>
  </AppDataProvider>;
}

function RouteContent({ item }) {
  let content;
  if (item.id === 'dashboard') content = <DashboardHome employeeDashboard={<Dashboard />} />;
  else if (item.id === 'admin/roles') content = <RoleAdministration />;
  else if (item.id === 'admin/accounts') content = <StaffAdministration accounts />;
  else if (item.id === 'admin/audit') content = <AccessAudit />;
  else {
    const PageComponent = PAGE_COMPONENTS[item.id];
    content = PageComponent ? <PageComponent key={item.id} /> : <PageStub key={item.id} title={item.label} />;
  }
  return <Suspense fallback={<div className="nx-page-loading"><div className="nx-page-loading__spinner" /></div>}>{content}</Suspense>;
}
