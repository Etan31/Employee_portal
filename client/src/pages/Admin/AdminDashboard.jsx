import { useState } from 'react';
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Activity, ArrowRight, ChevronRight, KeyRound, ShieldCheck, Users } from 'lucide-react';
import {
  LabeledRows, MetricRow, PreviewDialog, PreviewFeedback, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { WorkspaceChart } from '../../components/WorkspacePreview.jsx';
import { ROUTES, WORKSPACES } from '../../data/nav.js';
import { accountSummary, asOf, auditEvents, roleDistribution, services } from '../../data/sampleAdmin.js';
import { canAccess } from '../../utils/access.js';
import { RecordLink } from '../Workspace/RecordLink.jsx';
import { AdminPage } from './AdminPage.jsx';
import './AdminDashboard.css';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const workspace = WORKSPACES.find(({ id }) => id === 'admin');
const routes = {
  accounts: ROUTES.find(({ id }) => id === 'admin/accounts'),
  roles: ROUTES.find(({ id }) => id === 'admin/roles'),
  audit: ROUTES.find(({ id }) => id === 'admin/audit'),
  health: ROUTES.find(({ id }) => id === 'admin/health'),
};
const widgetRoutes = new Set(Object.values(routes));
const tools = ROUTES.filter(route => route.workspace === workspace.id && !widgetRoutes.has(route));
const employeeDashboard = ROUTES.find(({ id }) => id === 'my-dashboard');

const accountStates = [
  { key: 'active', label: 'Active' },
  { key: 'pending', label: 'Pending invitation' },
  { key: 'suspended', label: 'Suspended' },
  { key: 'deactivated', label: 'Deactivated' },
];
const serviceTones = { Healthy: 'positive', Degraded: 'warning', Unavailable: 'neutral' };
const recentEvents = auditEvents.slice(0, 4);

const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();
const roleChart = {
  data: {
    labels: roleDistribution.map(({ role }) => role),
    datasets: [{
      label: 'Assignments',
      data: roleDistribution.map(({ count }) => count ?? null),
      backgroundColor: chartColor('--nx-primary'),
      hoverBackgroundColor: chartColor('--nx-primary-700'),
      borderRadius: 4,
      maxBarThickness: 18,
    }],
  },
  options: {
    animation: false,
    indexAxis: 'y',
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { display: false } },
    scales: {
      x: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: chartColor('--nx-border') },
        ticks: { color: chartColor('--nx-text-soft'), precision: 0, maxTicksLimit: 5 },
        title: { display: true, text: 'Assignments', color: chartColor('--nx-text-soft') },
      },
      y: {
        border: { display: false },
        grid: { display: false },
        ticks: { autoSkip: false, color: chartColor('--nx-text-soft') },
      },
    },
  },
};

function DashboardPanel({ id, icon, title, route, children }) {
  return <section className="admin-panel adash-panel" aria-labelledby={id}>
    <SectionHeading id={id} icon={icon} title={title} route={route} linkLabel={route?.label} />
    {children}
  </section>;
}

function AccountPanel() {
  return <DashboardPanel id="adash-accounts" icon={Users} title="Account states" route={routes.accounts}>
    <dl className="adash-account-total">
      <dt>Total accounts</dt>
      <dd>{accountSummary.total ?? 'Unavailable'}</dd>
    </dl>
    <dl className="adash-account-states">
      {accountStates.map(({ key, label }) =>
        <MetricRow key={key} label={label} value={accountSummary[key]} />)}
    </dl>
  </DashboardPanel>;
}

function RolesPanel() {
  return <DashboardPanel id="adash-roles" icon={KeyRound} title="Role distribution" route={routes.roles}>
    {roleDistribution.some(({ count }) => count != null) ? <>
      <p className="adash-note">One account can have several roles.</p>
      <WorkspaceChart className="adash-role-chart">
        <Bar {...roleChart} role="img" aria-label="Assignments by role. Open View role counts for the values." />
      </WorkspaceChart>
      <details className="adash-role-values">
        <summary>View role counts<ChevronRight size={16} aria-hidden="true" /></summary>
        <dl>
          {roleDistribution.map(({ role, count }) =>
            <MetricRow key={role} label={role} value={count} unit={count === 1 ? 'assignment' : 'assignments'} />)}
        </dl>
      </details>
    </> : <PreviewFeedback title="No role counts to show for this snapshot." />}
  </DashboardPanel>;
}

function AuditPanel({ onOpen }) {
  return <DashboardPanel id="adash-audit" icon={ShieldCheck} title="Recent security activity" route={routes.audit}>
    {recentEvents.length ? <ul className="adash-audit-list">
      {recentEvents.map(event => <li key={event.id}>
        <button type="button" aria-haspopup="dialog" onClick={() => onOpen(event)}>
          <span className="adash-audit-copy">
            <strong>{event.action}</strong>
            <span>{event.target ?? 'Target unavailable'}</span>
            {event.time ? <time dateTime={event.dateTime}>{event.time}</time> : <span>Time unavailable</span>}
          </span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </li>)}
    </ul> : <PreviewFeedback title="No security events to show for this snapshot." />}
  </DashboardPanel>;
}

function HealthPanel() {
  return <DashboardPanel id="adash-health" icon={Activity} title="Service status" route={routes.health}>
    <p className="adash-note">Sample snapshot · {asOf}</p>
    {services.length ? <dl className="adash-services">
      {services.map(({ id, name, status }) => <MetricRow key={id} label={name}
        value={<PreviewStatus tone={serviceTones[status]}>{status ?? 'Status unavailable'}</PreviewStatus>} />)}
    </dl> : <PreviewFeedback title="No service statuses to show for this snapshot." />}
  </DashboardPanel>;
}

function AuditDetail({ event, onClose }) {
  return <PreviewDialog title="Security event" onClose={onClose}>
    <span className="admin-sample">Sample data</span>
    <LabeledRows rows={[
      ['Event', event.id], ['Action', event.action], ['Actor', event.actor],
      ['Target', event.target], ['Time', event.time && <time dateTime={event.dateTime}>{event.time}</time>],
    ]} />
    <RecordLink route={routes.audit} itemId={event.id} />
  </PreviewDialog>;
}

export function AdminDashboard({ permissions, state = 'ready' }) {
  const [event, setEvent] = useState(null);
  const showAccounts = canAccess(routes.accounts, permissions);
  const showRoles = canAccess(routes.roles, permissions);
  const showAudit = canAccess(routes.audit, permissions);
  const showHealth = canAccess(routes.health, permissions);
  const hasWidgets = showAccounts || showRoles || showAudit || showHealth;
  const permittedTools = tools.filter(route => canAccess(route, permissions));

  return <AdminPage title={workspace.label} context={hasWidgets ? `As of ${asOf}` : null} className="adash"
    state={state} empty="No administration activity to show for this period.">
    {(showAccounts || showRoles) && <div className="adash-grid adash-grid--access">
      {showAccounts && <AccountPanel />}
      {showRoles && <RolesPanel />}
    </div>}
    {(showAudit || showHealth) && <div className="adash-grid">
      {showAudit && <AuditPanel onOpen={setEvent} />}
      {showHealth && <HealthPanel />}
    </div>}
    {permittedTools.length > 0 && <DashboardPanel id="adash-tools" title="Workspace tools">
      <ul className="adash-tools">
        {permittedTools.map(route => <li key={route.id}>
          <a className="nx-preview-link" href={route.route}>{route.label}<ArrowRight size={15} aria-hidden="true" /></a>
        </li>)}
      </ul>
    </DashboardPanel>}
    {!hasWidgets && !permittedTools.length && <PreviewFeedback title="No administration tools have been assigned to your account." />}
    {canAccess(employeeDashboard, permissions) && <footer>
      <a className="nx-preview-link" href={employeeDashboard.route}>
        My employee dashboard<ArrowRight size={15} aria-hidden="true" />
      </a>
    </footer>}
    {event && showAudit && <AuditDetail event={event} onClose={() => setEvent(null)} />}
  </AdminPage>;
}
