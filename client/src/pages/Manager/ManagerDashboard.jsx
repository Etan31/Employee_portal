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
import { DashboardList } from '../Workspace/DashboardList.jsx';
import { dashboardChartProps } from '../Workspace/dashboardCharts.js';
import { formatAmount, hasBreakdown, isAmount, textOr } from '../Workspace/dashboardValues.js';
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
const total = coverage?.total;
const trend = (attendanceTrend ?? []).map(item => ({
  day: textOr(item?.day, 'Day unknown'), value: isAmount(item?.value) ? item.value : null,
}));
const showTotal = isAmount(total) && trend.every(({ value }) => value == null || value <= total);
const shiftCount = value => showTotal ? `${formatAmount(value)} of ${formatAmount(total)}` : formatAmount(value);
const trendData = {
  labels: trend.map(({ day }) => day),
  datasets: [{
    label: 'Direct reports on shift',
    data: trend.map(({ value }) => value),
    borderColor: chartColor('--nx-primary'),
    backgroundColor: chartColor('--nx-primary'),
    pointRadius: 4,
    pointHoverRadius: 6,
    clip: 6,
    tension: 0.22,
  }],
};
const trendChartProps = dashboardChartProps({
  animation: false,
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: { callbacks: { label: ({ raw }) => `${shiftCount(raw)} on shift` } },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { color: chartColor('--nx-border-strong') },
      ticks: { color: chartColor('--nx-text-soft'), maxRotation: 0 },
    },
    y: {
      min: 0,
      max: showTotal && total > 0 ? total : undefined,
      border: { display: false },
      grid: { color: chartColor('--nx-border') },
      ticks: { precision: 0, maxTicksLimit: 7, color: chartColor('--nx-text-soft') },
    },
  },
});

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
    { label: 'On shift', value: coverage?.onShift, tone: 'shift' },
    { label: 'On leave', value: coverage?.onLeave, tone: 'leave' },
    { label: 'Away', value: coverage?.away, tone: 'away' },
  ];

  return <DashboardPanel id="mdash-coverage" icon={Users} title="Team coverage" route={routes.team}>
    <div className="mdash-coverage">
      {isAmount(coverage?.onShift) && isAmount(total) && coverage.onShift <= total
        ? <p className="mdash-coverage-total"><strong>{formatAmount(coverage.onShift)}</strong> of {formatAmount(total)} direct {total === 1 ? 'report' : 'reports'} on shift</p>
        : <p className="mdash-coverage-total">Team coverage total unavailable</p>}
      {hasBreakdown(total, segments.map(segment => segment.value)) && <div className="mdash-coverage-bar" aria-hidden="true">
        {segments.map(({ tone, value }) => value > 0 &&
          <span key={tone} className={`mdash-segment mdash-segment--${tone}`} style={{ flexGrow: value }} />)}
      </div>}
      <dl className="mdash-coverage-legend">
        {segments.map(({ label, value, tone }) => <div key={tone}>
          <dt><span className={`mdash-segment mdash-segment--${tone}`} aria-hidden="true" />{label}</dt>
          <dd>{formatAmount(value)}</dd>
        </div>)}
      </dl>
    </div>
    {showCalendar && <ToolLink route={routes.calendar}>Team Calendar</ToolLink>}
  </DashboardPanel>;
}

function ReviewPanel({ id, icon, title, route, linkLabel, rows, toRow, countLabel, empty, onOpen }) {
  return <DashboardPanel id={id} icon={icon} title={title} route={route} linkLabel={linkLabel}>
    {rows?.length > 0 && <p className="mdash-panel-note">{countLabel}</p>}
    <DashboardList items={rows} empty={empty} className="mdash-review-list">
      {(record, index) => {
        const row = toRow(record);
        return <li key={row.id || index}>
          <button type="button" className="mdash-review-row" aria-haspopup="dialog" onClick={() => onOpen(row, route)}>
            <span className="mdash-review-copy">
              <strong dir="auto">{textOr(row.name, 'Name unavailable')}</strong>
              <span dir="auto">{row.summary}</span>
            </span>
            {row.status && <PreviewStatus tone={row.tone}>{row.status}</PreviewStatus>}
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </li>;
      }}
    </DashboardList>
  </DashboardPanel>;
}

function WorkloadPanel() {
  return <DashboardPanel id="mdash-workload" icon={ListChecks} title="Team workload" route={routes.tasks}>
    {team?.length > 0 && <p className="mdash-panel-note">Open tasks by direct report</p>}
    <DashboardList items={team} className="mdash-workload" empty="No team workload to show.">
      {({ id, name, initials, openTasks }, index) => <li key={id || index}>
        <span className="mdash-avatar" aria-hidden="true">{initials}</span>
        <span className="mdash-workload-name" dir="auto">{textOr(name, 'Name unavailable')}</span>
        {isAmount(openTasks) && isAmount(workload?.scaleMax) && workload.scaleMax > 0 && openTasks <= workload.scaleMax &&
          <span className="mdash-workload-track" aria-hidden="true">
            <span style={{ width: `${100 * openTasks / workload.scaleMax}%` }} />
          </span>}
        <span className="mdash-workload-count">
          {formatAmount(openTasks)}<span className="nx-sr-only"> {openTasks === 1 ? 'open task' : 'open tasks'}</span>
        </span>
      </li>}
    </DashboardList>
  </DashboardPanel>;
}

function TrendPanel() {
  return <DashboardPanel id="mdash-trend" icon={Activity} title="Attendance trend" route={routes.reports}>
    <p className="mdash-panel-note">Direct reports on shift · {reportPeriod}</p>
    {trend.some(({ value }) => value != null) ? <>
      <ManagerChart className="mdash-chart">
        <Line data={trendData} {...trendChartProps} role="img"
          aria-label="Daily direct reports on shift. Values also appear below the chart." />
      </ManagerChart>
      <dl className="mdash-trend-values" aria-label="Daily direct reports on shift">
        {trend.map(({ day, value }, index) => <div key={index}>
          <dt>{day}</dt>
          <dd>{value == null ? 'Unavailable' : shiftCount(value)}</dd>
        </div>)}
      </dl>
    </> : <PreviewFeedback title="No attendance values to show." />}
  </DashboardPanel>;
}

const leaveRow = request => ({
  id: request.id,
  name: request.name,
  summary: `${textOr(request.type, 'Leave type unavailable')} · ${textOr(request.dates, 'Dates unavailable')}`,
  status: textOr(request.status, 'Status unavailable'),
  tone: textOr(request.status, '') ? 'warning' : 'neutral',
  title: 'Leave request',
  fields: [
    ['Request', textOr(request.id)], ['Direct report', textOr(request.name)], ['Leave type', textOr(request.type)],
    ['Dates', textOr(request.dates)], ['Requested hours', formatAmount(request.hours)], ['Status', textOr(request.status)],
  ],
});

const exceptionRow = exception => ({
  id: exception.id,
  name: exception.name,
  summary: `${textOr(exception.issue, 'Issue unavailable')} · ${textOr(exception.date, 'Date unavailable')}`,
  title: 'Attendance exception',
  fields: [
    ['Exception', textOr(exception.id)], ['Direct report', textOr(exception.name)], ['Date', textOr(exception.date)],
    ['Issue', textOr(exception.issue)], ['Linked correction', textOr(exception.correctionId, 'None')],
  ],
});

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
        route={routes.approvals} rows={pendingLeave} toRow={leaveRow} countLabel={`${formatAmount(pendingLeave?.length)} awaiting your review`}
        empty="No leave requests awaiting review." onOpen={openDetail} />}
      {showExceptions && <ReviewPanel id="mdash-exceptions" icon={FileClock} title="Attendance exceptions"
        route={routes.exceptions} linkLabel="View calendar" rows={exceptions} toRow={exceptionRow}
        countLabel={`${formatAmount(exceptions?.length)} ${exceptions?.length === 1 ? 'exception' : 'exceptions'} in this snapshot`}
        empty="No attendance exceptions to show." onOpen={openDetail} />}
      {showTasks && <WorkloadPanel />}
      {showReports && <TrendPanel />}
    </div> : <PreviewFeedback title="No manager tools have been assigned to your account.">
      Contact your administrator if you need access.
    </PreviewFeedback>}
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
