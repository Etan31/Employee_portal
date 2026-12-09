import { useState } from 'react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { WORKSPACES } from '../../data/nav.js';
import { useWorkspace } from '../../hooks/workspace.hooks.js';
import { Workspace } from './Workspace.jsx';
import { ProtectedRoute } from '../../components/ProtectedRoute/ProtectedRoute.jsx';
import './Workspace.css';

/** One dashboard URL; the authenticated grants determine the rendered workspace. */
export function DashboardHome({ employeeDashboard }) {
  const { permissions } = useAuth();
  const { workspace, selected, selectWorkspace } = useWorkspace(permissions);
  const [error, setError] = useState('');
  const available = WORKSPACES.filter(workspace => permissions.includes(workspace.permission));
  const canViewEmployee = permissions.includes('dashboard.read');

  const select = event => {
    try { selectWorkspace(event.target.value); setError(''); }
    catch { setError('Workspace could not be remembered. Enable tab storage and try again.'); }
  };

  return <>
    {error && <p role="alert">{error}</p>}
    {available.length + Number(canViewEmployee) > 1 && <label className="nx-workspace-switcher">
      Workspace
      <select aria-label="Workspace" value={selected} onChange={select}>
        {available.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        {canViewEmployee && <option value="employee">My employee dashboard</option>}
      </select>
    </label>}
    {workspace ? <ProtectedRoute requiredPermissions={[workspace.permission]}>
      <Workspace key={workspace.id} workspaceId={workspace.id} />
    </ProtectedRoute> : <ProtectedRoute requiredPermissions={['dashboard.read']}>{employeeDashboard}</ProtectedRoute>}
  </>;
}
