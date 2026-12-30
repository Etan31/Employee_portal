import { lazy } from 'react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { PageBoundary } from './PageBoundary.jsx';
import { PreviewFeedback } from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { canAccess } from '../../utils/access.js';
import './Workspace.css';

const ManagerDashboard = lazy(() => import('../Manager/ManagerDashboard.jsx')
  .then(module => ({ default: module.ManagerDashboard })));
const HRDashboard = lazy(() => import('../HR/HRDashboard.jsx')
  .then(module => ({ default: module.HRDashboard })));
const SupportDashboard = lazy(() => import('../Support/SupportDashboard.jsx')
  .then(module => ({ default: module.SupportDashboard })));
const AdminDashboard = lazy(() => import('../Admin/AdminDashboard.jsx')
  .then(module => ({ default: module.AdminDashboard })));

const dashboards = { manager: ManagerDashboard, hr: HRDashboard, support: SupportDashboard, admin: AdminDashboard };

export function Workspace({ workspace }) {
  const { permissions } = useAuth();
  const Dashboard = dashboards[workspace.id];
  if (!Dashboard) return <PreviewFeedback kind="unavailable" title="This workspace is unavailable." />;

  // Discard open details when access changes, even if a grant is later restored.
  const grants = ROUTES.filter(route => route.workspace === workspace.id && canAccess(route, permissions))
    .map(route => route.id).join(',');
  return <PageBoundary label={workspace.label} dashboard>
    <Dashboard key={grants} permissions={permissions} />
  </PageBoundary>;
}
