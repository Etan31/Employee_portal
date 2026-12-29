import { lazy } from 'react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { PreviewFeedback } from '../../components/PreviewUI.jsx';
import './Workspace.css';

const ManagerDashboard = lazy(() => import('../Manager/ManagerDashboard.jsx')
  .then(module => ({ default: module.ManagerDashboard })));
const HRDashboard = lazy(() => import('../HR/HRDashboard.jsx')
  .then(module => ({ default: module.HRDashboard })));
const SupportDashboard = lazy(() => import('../Support/SupportDashboard.jsx')
  .then(module => ({ default: module.SupportDashboard })));
const AdminDashboard = lazy(() => import('../Admin/AdminDashboard.jsx')
  .then(module => ({ default: module.AdminDashboard })));

export function Workspace({ workspaceId }) {
  const { permissions } = useAuth();
  if (workspaceId === 'manager') return <ManagerDashboard permissions={permissions} />;
  if (workspaceId === 'hr') return <HRDashboard permissions={permissions} />;
  if (workspaceId === 'support') return <SupportDashboard permissions={permissions} />;
  if (workspaceId === 'admin') return <AdminDashboard permissions={permissions} />;
  return <PreviewFeedback kind="unavailable" title="This workspace is unavailable." />;
}
