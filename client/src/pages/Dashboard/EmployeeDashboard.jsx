import { Component, lazy, Suspense, useState } from 'react';
import {
  CalendarDays, ChevronRight, CircleAlert, ClipboardList, Clock3, FileClock, Wallet, X,
} from 'lucide-react';
import { ROUTES } from '../../data/nav.js';
import { attendanceCorrections, attendanceWeek } from '../../data/workspace/time.js';
import { leaveBalance, leaveRequests } from '../../data/workspace/time.js';
import { assignedTasks } from '../../data/workspace/tasks.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { PreviewDialog, PreviewFeedback, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { canAccess } from '../../utils/access.js';
import { RecordLink } from '../Workspace/RecordLink.jsx';
import './EmployeeDashboard.css';

const HoursChart = lazy(() => import('./EmployeeHoursChart.jsx'));
const timeRoute = ROUTES.find(({ id }) => id === 'time-management');
const leaveRoute = { ...timeRoute, route: `${timeRoute.route}?section=leave` };
const taskRoute = ROUTES.find(({ id }) => id === 'task-box');
const pendingRequests = [...leaveRequests, ...attendanceCorrections];
const feedback = {
  empty: 'No activity to show for this period.',
  skeleton: 'Loading your dashboard…',
  error: 'Dashboard activity could not be displayed.',
  unavailable: 'Dashboard activity is unavailable for this period.',
};

function PanelHeading(props) {
  return <SectionHeading {...props} className="edash-panel-heading" iconClassName="edash-panel-icon" linkClassName="edash-link" />;
}

function Status(props) {
  return <PreviewStatus {...props} className="edash-status" />;
}

class HoursPlotBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return <p className="edash-plot-message" role="status">
      <CircleAlert size={18} aria-hidden="true" />The chart is unavailable. Daily hours are listed below.
    </p>;
  }
}

function HoursSkeleton() {
  return <div className="edash-plot-skeleton" role="status">
    <span className="nx-sr-only">Loading weekly hours chart</span>
    <div aria-hidden="true"><i /><i /><i /><i /><i /></div>
  </div>;
}

function WeeklyHours({ week }) {
  return <figure className="edash-week" aria-labelledby="edash-week-title">
    <figcaption className="edash-week-heading">
      <div>
        <h3 id="edash-week-title">Weekly hours</h3>
        <p>{week.period} · As of {week.asOf}</p>
      </div>
      <p className="edash-week-total">
        <strong>{week.recordedHours} <span>h</span></strong>
        <span>of {week.scheduledHours} h scheduled</span>
      </p>
    </figcaption>
    <div className="edash-chart-legend" aria-hidden="true">
      <span className="edash-legend-recorded">Recorded</span>
      <span className="edash-legend-scheduled">Scheduled</span>
    </div>
    <HoursPlotBoundary>
      <Suspense fallback={<HoursSkeleton />}>
        <HoursChart days={week.days} />
      </Suspense>
    </HoursPlotBoundary>
    <details className="edash-hours-details">
      <summary>View daily hours <ChevronRight size={16} aria-hidden="true" /></summary>
      <div className="edash-hours-scroll" role="region" aria-label="Daily hours" tabIndex={0}>
        <table>
          <caption className="nx-sr-only">Recorded and scheduled hours, {week.period}</caption>
          <thead><tr><th scope="col">Day</th><th scope="col">Recorded</th><th scope="col">Scheduled</th></tr></thead>
          <tbody>{week.days.map(day => <tr key={day.date}>
            <th scope="row"><time dateTime={day.date}>{day.dateLabel}</time></th>
            <td>{day.recorded === null ? 'Unavailable' : `${day.recorded} h`}</td>
            <td>{day.scheduled} h</td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </figure>;
}

function AttendancePanel() {
  const shift = attendanceWeek?.shift;
  return <section className="edash-panel edash-panel--attendance" aria-labelledby="edash-attendance-title">
    <PanelHeading icon={Clock3} title="Shift & attendance" id="edash-attendance-title"
      route={timeRoute} linkLabel="Time management" />
    {shift && <div className="edash-shift">
      <div className="edash-shift-layout">
        <div className="edash-shift-schedule">
          <div>
            <p className="edash-shift-label">Scheduled shift</p>
            <p className="edash-shift-time">{shift.schedule}</p>
          </div>
          <Status tone="positive">{shift.status}</Status>
        </div>
        <dl className="edash-punches">
          <div><dt>Clock-in</dt><dd>{shift.clockIn ?? 'Not recorded'}</dd></div>
          <div><dt>Clock-out</dt><dd>{shift.clockOut ?? 'Not recorded'}</dd></div>
        </dl>
      </div>
    </div>}
    {attendanceWeek ? <WeeklyHours week={attendanceWeek} /> : <PreviewFeedback title="No attendance records" />}
  </section>;
}

function LeavePanel() {
  const { date, dateLabel, totalHours, types = [] } = leaveBalance ?? {};
  return <section className="edash-panel edash-panel--leave" aria-labelledby="edash-leave-title">
    <PanelHeading icon={Wallet} title="Leave balances" id="edash-leave-title"
      route={leaveRoute} linkLabel="View leave" />
    {leaveBalance ? <>
    <div className="edash-leave-total">
      <p className="edash-muted">Available on <time dateTime={date}>{dateLabel}</time></p>
      <p><strong>{totalHours}</strong> <span>hours</span></p>
    </div>
    <dl className="edash-balances">{types.map(type => <div key={type.id}>
      <dt>{type.label}</dt><dd>{type.hours} <span>h</span></dd>
    </div>)}</dl>
    <p className="edash-leave-note">Balances reflect approved leave.</p>
    </> : <PreviewFeedback title="No leave balances to show" />}
  </section>;
}

function ActivityPanel({ id, icon, title, route, linkLabel, rows, empty, onOpen }) {
  return <section className="edash-panel edash-panel--activity" aria-labelledby={id}>
    <PanelHeading icon={icon} title={title} id={id} route={route} linkLabel={linkLabel} />
    {rows.length ? <ul className="edash-rows">
      {rows.map(row => <li key={row.id}>
        <button type="button" className="edash-row" aria-haspopup="dialog" onClick={() => onOpen(row)}>
          <span className="edash-row-copy">
            <span className="edash-row-title">{row.title}</span>
            <span className="edash-row-meta"><time dateTime={row.date}>{row.dateLabel}</time><span aria-hidden="true">·</span>{row.summary}</span>
          </span>
          <Status tone={row.tone}>{row.status}</Status>
          <ChevronRight size={17} aria-hidden="true" className="edash-row-arrow" />
        </button>
      </li>)}
    </ul> : <p className="edash-empty">{empty}</p>}
  </section>;
}

function ActivityDetail({ item, route, onClose }) {
  return <PreviewDialog className="edash-detail" bodyClassName="edash-detail-body" onClose={onClose}
    header={() => <header className="edash-detail-header">
      <p className="edash-detail-id">{item.id}</p>
      <button type="button" className="edash-detail-close" aria-label="Close details" onClick={onClose}>
        <X size={21} aria-hidden="true" />
      </button>
    </header>}>
      {id => <>
        <h2 id={id}>{item.title}</h2>
        <Status tone={item.tone}>{item.status}</Status>
        <dl>{item.fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? 'Unavailable'}</dd></div>)}</dl>
        <RecordLink className="edash-link" route={route} itemId={item.id} />
      </>}
    </PreviewDialog>;
}

export default function EmployeeDashboard({ state = 'ready' }) {
  const { permissions } = useAuth();
  const [detail, setDetail] = useState(null);
  const canViewTime = canAccess(timeRoute, permissions);
  const canViewTasks = canAccess(taskRoute, permissions);
  const hasContent = canViewTime || canViewTasks;

  return <div className="edash">
    <header className="edash-header">
      <div>
        <h1 className="nx-welcome-card__title">Employee dashboard</h1>
        {canViewTime && attendanceWeek && <p className="edash-date">
          <CalendarDays size={16} aria-hidden="true" />
          <time dateTime={attendanceWeek.businessDate}>{attendanceWeek.dateLabel}</time>
          <span aria-hidden="true">·</span><span>{attendanceWeek.timeZoneLabel}</span>
        </p>}
      </div>
    </header>
    {!hasContent ? <p className="edash-panel edash-empty">No dashboard modules have been assigned to your account.</p>
      : feedback[state] ? <PreviewFeedback kind={state} title={feedback[state]} />
      : <div className="edash-grid">
      {canViewTime && <><AttendancePanel /><LeavePanel /></>}
      {canViewTasks && <ActivityPanel id="edash-tasks-title" icon={ClipboardList} title="Assigned tasks"
        route={taskRoute} linkLabel="Task Box" rows={assignedTasks} empty="No assigned tasks."
        onOpen={item => setDetail({ item, route: taskRoute })} />}
      {canViewTime && <ActivityPanel id="edash-requests-title" icon={FileClock} title="Pending requests"
        rows={pendingRequests} empty="No requests awaiting review."
        onOpen={item => setDetail({ item, route: timeRoute })} />}
    </div>}
    {state === 'ready' && detail && canAccess(detail.route, permissions) &&
      <ActivityDetail item={detail.item} route={detail.route} onClose={() => setDetail(null)} />}
  </div>;
}
