import { useState } from 'react';
import { CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Activity, ArrowRight, ChevronRight, ClipboardList, FileClock, ListChecks, Users } from 'lucide-react';
import {
  LabeledRows, PreviewDialog, PreviewFeedback, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES, WORKSPACES } from '../../data/nav.js';
import { attendanceTrend, coverage, exceptions, pendingLeave, reportPeriod, snapshot, team, workload } from '../../data/sampleManager.js';
import { canAccess } from '../../utils/access.js';
import { RecordLink } from '../Workspace/RecordLink.jsx';
import { ManagerChart, ManagerPage } from './ManagerPage.jsx';
import './ManagerDashboard.css';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

const workspace = WORKSPACES.find(({ id }) => id === 'manager');
const routes = {
  team: ROUTES.find(({ id }) => id === 'manager/team'),
  calendar: ROUTES.find(({ id }) => id === 'manager/calendar'),
  approvals: ROUTES.find(({ id }) => id === 'manager/leave-approvals'),
  exceptions: ROUTES.find(({ id }) => id === 'manager/attendance-exceptions'),
  tasks: ROUTES.find(({ id }) => id === 'manager/tasks'),
  reports: ROUTES.find(({ id }) => id === 'manager/reports'),
  employee: ROUTES.find(({ id }) => id === 'my-dashboard'),
};

const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();
const trendData = {
  labels: attendanceTrend.map(({ day }) => day),
  datasets: [{
    label: 'Direct reports on shift',
    data: attendanceTrend.map(({ value }) => value),
    borderColor: chartColor('--nx-primary'),
    backgroundColor: chartColor('--nx-primary'),
    pointRadius: 4,
    pointHoverRadius: 6,
    clip: 6,
    tension: 0.22,
  }],
};
const trendOptions = {
  animation: false,
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: { callbacks: { label: ({ formattedValue }) => `${formattedValue} of ${coverage.total} on shift` } },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { color: chartColor('--nx-border-strong') },
      ticks: { color: chartColor('--nx-text-soft') },
    },
    y: {
      min: 0,
      max: coverage.total,
      border: { display: false },
      grid: { color: chartColor('--nx-border') },
      ticks: { stepSize: 1, color: chartColor('--nx-text-soft') },
    },
  },
};

function ToolLink({ route, children }) {
  return <a className="mdash-link" href={route.route}>{children}<ArrowRight size={15} aria-hidden="true" /></a>;
}

function DashboardPanel({ id, icon, title, route, linkLabel = route.label, children }) {
  return <section className="mgr-panel mdash-panel" aria-labelledby={id}>
    <SectionHeading id={id} icon={icon} title={title} route={route} linkLabel={linkLabel}
      className="mdash-panel-heading" iconClassName="mdash-panel-icon" linkClassName="mdash-link" />
    {children}
  </section>;
}

function CoveragePanel({ showCalendar }) {
  const segments = [
    { label: 'On shift', value: coverage.onShift, tone: 'shift' },
    { label: 'On leave', value: coverage.onLeave, tone: 'leave' },
    { label: 'Away', value: coverage.away, tone: 'away' },
  ];

  return <DashboardPanel id="mdash-coverage" icon={Users} title="Team coverage" route={routes.team}>
    <div className="mdash-coverage">
      <p className="mdash-coverage-total"><strong>{coverage.onShift}</strong> of {coverage.total} direct reports on shift</p>
      <div className="mdash-coverage-bar" aria-hidden="true">
        {segments.map(({ tone, value }) => value > 0 &&
          <span key={tone} className={`mdash-segment mdash-segment--${tone}`} style={{ flexGrow: value }} />)}
      </div>
      <dl className="mdash-coverage-legend">
        {segments.map(({ label, value, tone }) => <div key={tone}>
          <dt><span className={`mdash-segment mdash-segment--${tone}`} aria-hidden="true" />{label}</dt>
          <dd>{value ?? 'Unavailable'}</dd>
        </div>)}
      </dl>
    </div>
    {showCalendar && <ToolLink route={routes.calendar}>Team Calendar</ToolLink>}
  </DashboardPanel>;
}

function ReviewPanel({ id, icon, title, route, linkLabel, rows, countLabel, empty, onOpen }) {
  return <DashboardPanel id={id} icon={icon} title={title} route={route} linkLabel={linkLabel}>
    {rows.length ? <>
      <p className="mdash-panel-note">{countLabel}</p>
      <ul className="mdash-review-list">
        {rows.map(row => <li key={row.id}>
          <button type="button" className="mdash-review-row" aria-haspopup="dialog" onClick={() => onOpen(row, route)}>
            <span className="mdash-review-copy">
              <strong>{row.name}</strong>
              <span>{row.summary}</span>
            </span>
            {row.status && <PreviewStatus tone="warning">{row.status}</PreviewStatus>}
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </li>)}
      </ul>
    </> : <PreviewFeedback title={empty} />}
  </DashboardPanel>;
}

function WorkloadPanel() {
  return <DashboardPanel id="mdash-workload" icon={ListChecks} title="Team workload" route={routes.tasks}>
    {team.length ? <>
      <p className="mdash-panel-note">Open tasks by direct report</p>
      <ul className="mdash-workload">
        {team.map(({ id, name, initials, openTasks }) => <li key={id}>
          <span className="mdash-avatar" aria-hidden="true">{initials}</span>
          <span className="mdash-workload-name">{name}</span>
          <span className="mdash-workload-track" aria-hidden="true">
            <span style={{ width: `${100 * (openTasks ?? 0) / workload.scaleMax}%` }} />
          </span>
          <span className="mdash-workload-count">
            {openTasks ?? 'Unavailable'}<span className="nx-sr-only"> open tasks</span>
          </span>
        </li>)}
      </ul>
    </> : <PreviewFeedback title="No team workload to show." />}
  </DashboardPanel>;
}

function TrendPanel() {
  return <DashboardPanel id="mdash-trend" icon={Activity} title="Attendance trend" route={routes.reports}>
    <p className="mdash-panel-note">Direct reports on shift · {reportPeriod}</p>
    {attendanceTrend.some(({ value }) => value != null) ? <>
      <ManagerChart className="mdash-chart">
        <Line data={trendData} options={trendOptions} role="img"
          aria-label="Daily direct reports on shift. Values also appear below the chart." />
      </ManagerChart>
      <dl className="mdash-trend-values" aria-label="Daily direct reports on shift">
        {attendanceTrend.map(({ day, value }) => <div key={day}>
          <dt>{day}</dt>
          <dd>{value == null ? 'Unavailable' : `${value} of ${coverage.total}`}</dd>
        </div>)}
      </dl>
    </> : <PreviewFeedback title="No attendance values to show." />}
  </DashboardPanel>;
}

const leaveRows = pendingLeave.map(request => ({
  ...request,
  summary: `${request.type} · ${request.dates}`,
  title: 'Leave request',
  fields: [
    ['Request', request.id], ['Direct report', request.name], ['Leave type', request.type],
    ['Dates', request.dates], ['Requested hours', request.hours], ['Status', request.status],
  ],
}));

const exceptionRows = exceptions.map(exception => ({
  ...exception,
  summary: `${exception.issue} · ${exception.date}`,
  title: 'Attendance exception',
  fields: [
    ['Exception', exception.id], ['Direct report', exception.name], ['Date', exception.date],
    ['Issue', exception.issue], ['Linked correction', exception.correctionId ?? 'None'],
  ],
}));

export function ManagerDashboard({ permissions, state }) {
  const [detail, setDetail] = useState(null);
  const showTeam = canAccess(routes.team, permissions);
  const showApprovals = canAccess(routes.approvals, permissions);
  const showExceptions = canAccess(routes.exceptions, permissions);
  const showTasks = canAccess(routes.tasks, permissions);
  const showReports = canAccess(routes.reports, permissions);
  const hasWidgets = showTeam || showApprovals || showExceptions || showTasks || showReports;
  const openDetail = (record, route) => setDetail({ record, route });

  return <ManagerPage className="mdash" title={workspace.label} context={hasWidgets ? `As of ${snapshot}` : null}
    state={state} empty="No team activity for this period.">
    {hasWidgets ? <div className="mdash-grid">
      {showTeam && <CoveragePanel showCalendar={canAccess(routes.calendar, permissions)} />}
      {showApprovals && <ReviewPanel id="mdash-approvals" icon={ClipboardList} title="Pending leave"
        route={routes.approvals} rows={leaveRows} countLabel={`${leaveRows.length} awaiting your review`}
        empty="No leave requests awaiting review." onOpen={openDetail} />}
      {showExceptions && <ReviewPanel id="mdash-exceptions" icon={FileClock} title="Attendance exceptions"
        route={routes.exceptions} linkLabel="View calendar" rows={exceptionRows}
        countLabel={`${exceptionRows.length} exceptions in this snapshot`}
        empty="No attendance exceptions to show." onOpen={openDetail} />}
      {showTasks && <WorkloadPanel />}
      {showReports && <TrendPanel />}
    </div> : <PreviewFeedback title="No manager tools have been assigned to your account." />}
    {canAccess(routes.employee, permissions) && <footer className="mdash-footer">
      <ToolLink route={routes.employee}>My employee dashboard</ToolLink>
    </footer>}
    {detail && canAccess(detail.route, permissions) && <PreviewDialog
      title={detail.record.title} onClose={() => setDetail(null)}>
      <span className="mgr-sample">Sample data</span>
      <LabeledRows rows={detail.record.fields} />
      <RecordLink className="mdash-link" route={detail.route} itemId={detail.record.id} />
    </PreviewDialog>}
  </ManagerPage>;
}
