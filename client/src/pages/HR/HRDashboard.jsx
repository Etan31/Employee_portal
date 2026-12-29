import { useState } from 'react';
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { ArrowRight, CalendarClock, ChevronRight, ClipboardList, GitBranch, Users, Wallet } from 'lucide-react';
import { LabeledRows, MetricRow, PreviewDialog, PreviewFeedback, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { ROUTES, WORKSPACES } from '../../data/nav.js';
import {
  activeHeadcount, asOf, attendanceSummary, departments, leaveDistribution, leavePeriod, leaveTotal,
  lifecycleStages, requestStatusTones, requestSummary, workforce,
} from '../../data/sampleHR.js';
import { canAccess } from '../../utils/access.js';
import { RecordLink } from '../Workspace/RecordLink.jsx';
import { HRChart, HRPage } from './HRPage.jsx';
import { headcountData, headcountOptions } from './hrCharts.js';
import './HRDashboard.css';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const workspace = WORKSPACES.find(({ id }) => id === 'hr');
const routes = {
  people: ROUTES.find(({ id }) => id === 'hr/employees'),
  lifecycle: ROUTES.find(({ id }) => id === 'hr/lifecycle'),
  attendance: ROUTES.find(({ id }) => id === 'hr/attendance'),
  reports: ROUTES.find(({ id }) => id === 'hr/reports'),
  requests: ROUTES.find(({ id }) => id === 'hr/requests'),
};
const widgetRoutes = new Set(Object.values(routes));
const tools = ROUTES.filter(route => route.workspace === 'hr' && !widgetRoutes.has(route));
const employeeDashboard = ROUTES.find(({ id }) => id === 'my-dashboard');

const attendanceRows = attendanceSummary.exceptions.map(({ id, name, issue }) => ({
  id: workforce.find(person => person.id === id)?.employeeNumber,
  title: name,
  subtitle: issue,
  fields: [['Employee', name], ['Date', attendanceSummary.date], ['Exception', issue]],
}));
const requestRows = requestSummary.cases.map(({ id, subject, status }) => ({
  id,
  title: subject,
  subtitle: id,
  status,
  fields: [['Request', id], ['Subject', subject], ['Status', status], ['As of', asOf]],
}));

function DashboardPanel({ id, icon, title, route, children }) {
  return <section className="hr-panel hrdash-panel" aria-labelledby={id}>
    <SectionHeading id={id} icon={icon} title={title} route={route} linkLabel={route.label}
      className="hrdash-heading" iconClassName="hrdash-heading-icon" linkClassName="hrdash-link" />
    {children}
  </section>;
}

function HeadcountPanel() {
  return <DashboardPanel id="hrdash-headcount" icon={Users} title="Department headcount" route={routes.people}>
    <p className="hrdash-metric"><strong>{activeHeadcount}</strong> active employees across all departments</p>
    {departments.length ? <>
      <HRChart className="hrdash-chart">
        <Bar data={headcountData} options={headcountOptions} role="img"
          aria-label="Active employee counts by department. Open View department counts for the values." />
      </HRChart>
      <details className="hrdash-chart-values">
        <summary>View department counts<ChevronRight size={16} aria-hidden="true" /></summary>
        <dl>{departments.map(({ name, count }) =>
          <MetricRow key={name} label={name} value={count} unit={count === 1 ? 'employee' : 'employees'} />
        )}</dl>
      </details>
    </> : <PreviewFeedback title="No department counts to show." />}
  </DashboardPanel>;
}

function LifecyclePanel() {
  return <DashboardPanel id="hrdash-lifecycle" icon={GitBranch} title="Employee lifecycle" route={routes.lifecycle}>
    <p className="hrdash-note">Onboarding and offboarding cases · As of {asOf}</p>
    {lifecycleStages.length ? <dl className="hrdash-stages">
      {lifecycleStages.map(({ label, count }) => <MetricRow key={label} label={label} value={count} />)}
    </dl> : <PreviewFeedback title="No lifecycle stages to show." />}
  </DashboardPanel>;
}

function ReviewPanel({ id, icon, title, route, context, metric, unit, rows, empty, detailTitle, onOpen }) {
  return <DashboardPanel id={id} icon={icon} title={title} route={route}>
    <p className="hrdash-note">{context}</p>
    <p className="hrdash-metric"><strong>{metric}</strong> {unit}</p>
    {rows.length ? <ul className="hrdash-review">
      {rows.map(row => <li key={row.id}>
        <button type="button" aria-haspopup="dialog" onClick={() => onOpen({ route, title: detailTitle, id: row.id, fields: row.fields })}>
          <span className="hrdash-review-text"><strong>{row.title}</strong><span>{row.subtitle}</span></span>
          {row.status && <PreviewStatus tone={requestStatusTones[row.status]}>{row.status}</PreviewStatus>}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </li>)}
    </ul> : <PreviewFeedback title={empty} />}
  </DashboardPanel>;
}

function LeavePanel() {
  return <DashboardPanel id="hrdash-leave" icon={Wallet} title="Leave distribution" route={routes.reports}>
    <p className="hrdash-note">{leavePeriod} · All departments</p>
    <p className="hrdash-metric"><strong>{leaveTotal}</strong> approved leave hours</p>
    {leaveDistribution.length ? <>
      <div className="hrdash-leave-bar" aria-hidden="true">
        {leaveDistribution.map(({ label, hours }, index) => hours > 0 &&
          <span key={label} className={`hrdash-series--${index % 3}`} style={{ flexGrow: hours }} />
        )}
      </div>
      <dl className="hrdash-leave-values">
        {leaveDistribution.map(({ label, hours }, index) =>
          <MetricRow key={label}
            label={<><span className={`hrdash-series--${index % 3}`} aria-hidden="true" />{label}</>}
            value={hours} unit="h" />
        )}
      </dl>
    </> : <PreviewFeedback title="No leave values to show." />}
  </DashboardPanel>;
}

export function HRDashboard({ permissions, state = 'ready' }) {
  const [detail, setDetail] = useState(null);
  const showPeople = canAccess(routes.people, permissions);
  const showLifecycle = canAccess(routes.lifecycle, permissions);
  const showAttendance = canAccess(routes.attendance, permissions);
  const showLeave = canAccess(routes.reports, permissions);
  const showRequests = canAccess(routes.requests, permissions);
  const permittedTools = tools.filter(route => canAccess(route, permissions));
  const hasWidgets = showPeople || showLifecycle || showAttendance || showLeave || showRequests;

  return <HRPage title={workspace.label} context={hasWidgets ? `As of ${asOf}` : null}
    state={state} empty="No HR activity to show for this period." className="hrdash">
    {(showPeople || showLifecycle) && <div className="hrdash-overview">
      {showPeople && <HeadcountPanel />}
      {showLifecycle && <LifecyclePanel />}
    </div>}
    {(showAttendance || showLeave || showRequests) && <div className="hrdash-summaries">
      {showAttendance && <ReviewPanel id="hrdash-attendance" icon={CalendarClock} title="Daily coverage"
        route={routes.attendance} context={attendanceSummary.date} metric={attendanceSummary.complete}
        unit={`of ${attendanceSummary.total} attendance records complete`} rows={attendanceRows}
        empty="No attendance exceptions to show." detailTitle="Attendance exception" onOpen={setDetail} />}
      {showLeave && <LeavePanel />}
      {showRequests && <ReviewPanel id="hrdash-requests" icon={ClipboardList} title="Open cases"
        route={routes.requests} context={`As of ${asOf}`} metric={requestSummary.open}
        unit={`open of ${requestSummary.total} cases`} rows={requestRows}
        empty="No HR request examples to show." detailTitle="HR request" onOpen={setDetail} />}
    </div>}
    {permittedTools.length > 0 && <section className="hr-panel hrdash-panel" aria-labelledby="hrdash-tools">
      <SectionHeading id="hrdash-tools" title="Workspace tools" className="hrdash-heading" />
      <ul className="hrdash-tools">{permittedTools.map(route => <li key={route.id}>
        <a className="hrdash-link" href={route.route}>{route.label}<ArrowRight size={15} aria-hidden="true" /></a>
      </li>)}</ul>
    </section>}
    {!hasWidgets && !permittedTools.length && <PreviewFeedback title="No HR tools have been assigned to your account." />}
    {canAccess(employeeDashboard, permissions) && <footer>
      <a className="hrdash-link" href={employeeDashboard.route}>
        My employee dashboard<ArrowRight size={15} aria-hidden="true" />
      </a>
    </footer>}
    {detail && canAccess(detail.route, permissions) && <PreviewDialog title={detail.title} onClose={() => setDetail(null)}>
      <span className="hr-sample">Sample data</span>
      <LabeledRows rows={detail.fields} />
      <RecordLink className="hrdash-link" route={detail.route} itemId={detail.id} />
    </PreviewDialog>}
  </HRPage>;
}
