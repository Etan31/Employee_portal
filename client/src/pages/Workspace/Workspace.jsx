import { lazy, Suspense, useEffect, useState } from 'react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary.jsx';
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

function WorkspaceLoad({ label, failed = false }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (failed) return;
    const timer = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(timer);
  }, [failed]);

  return <div className="nx-workspace-load">
    {failed && <h1>{label}</h1>}
    <PreviewFeedback kind={failed ? 'error' : 'skeleton'}
      title={failed ? 'This dashboard could not load.' : `Loading ${label}…`}>
      {(failed || slow) && 'Check your connection and reload the page. If the problem continues, contact support.'}
    </PreviewFeedback>
    {(failed || slow) && <button type="button" className="nx-workspace__button nx-workspace__button--primary"
      onClick={() => window.location.reload()}>Reload page</button>}
  </div>;
}

export function Workspace({ workspace }) {
  const { permissions } = useAuth();
  const Dashboard = dashboards[workspace.id];
  if (!Dashboard) return <PreviewFeedback kind="unavailable" title="This workspace is unavailable." />;

  // Discard open details when access changes, even if a grant is later restored.
  const grants = ROUTES.filter(route => route.workspace === workspace.id && canAccess(route, permissions))
    .map(route => route.id).join(',');
  return <ErrorBoundary fallback={<WorkspaceLoad label={workspace.label} failed />}>
    <Suspense fallback={<WorkspaceLoad label={workspace.label} />}>
      <Dashboard key={grants} permissions={permissions} />
    </Suspense>
  </ErrorBoundary>;
}
