import { useId, useState } from 'react';
import { CalendarCheck, Check, ChevronRight, GitBranch, X } from 'lucide-react';
import {
  LabeledRows, PreviewDialog, PreviewFeedback, PreviewForm, PreviewStatus, PreviewTabs, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { historicalFallbackLeave, pendingFallbackLeave } from '../../data/sampleAdminFallbackLeave.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { AdminPage } from './AdminPage.jsx';
import './FallbackLeaveApprovals.css';

const fallbackRoute = ROUTES.find(({ id }) => id === 'admin/fallback-approvals');

const sections = {
  pending: { label: 'Pending', cases: pendingFallbackLeave, empty: 'No requests are awaiting fallback review.' },
  history: { label: 'History', cases: historicalFallbackLeave, empty: 'No completed fallback decisions to display.' },
};

const tabs = Object.entries(sections).map(([id, { label, cases }]) => ({ id, label: `${label} (${cases.length})` }));
const statusTones = { 'Pending review': 'warning', Approved: 'positive', Rejected: 'danger' };
const decisions = {
  approve: { review: 'Review approval', title: 'Approve fallback request?', command: 'Approve request', icon: Check },
  reject: { review: 'Review rejection', title: 'Reject fallback request?', command: 'Reject request', icon: X },
};

function RoutingContext() {
  const headingId = useId();

  return <section className="admin-panel fallback-leave__context" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title="Fallback routing" icon={GitBranch} />
    <p>System Administration reviews leave requests explicitly routed here when a manager or delegate can’t review them.</p>
  </section>;
}

function RequestDates({ request }) {
  if (!request.startDate) return 'Date unavailable';

  return <>
    <time dateTime={request.startDate}>{request.startLabel}</time>
    {request.endDate && <> – <time dateTime={request.endDate}>{request.endLabel}</time></>}
  </>;
}

function hoursLabel(hours) {
  return hours == null ? 'Hours unavailable' : `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

function RequestStatus({ request }) {
  return <PreviewStatus tone={statusTones[request.status]}>{request.status ?? 'Status unavailable'}</PreviewStatus>;
}

function RouteReason({ request, detail = false }) {
  return <div className="fallback-leave__route">
    <span><GitBranch size={15} aria-hidden="true" /> Fallback route</span>
    <strong>{request.routeReason ?? 'Routing reason unavailable'}</strong>
    {detail && request.routeDetail && <p>{request.routeDetail}</p>}
  </div>;
}

function RequestIdentity({ request }) {
  return <div className="fallback-leave__identity">
    <strong>{request.employee?.name ?? 'Employee unavailable'}</strong>
    <span>{request.leaveType ?? 'Leave type unavailable'} · {request.id}</span>
  </div>;
}

function CaseQueue({ onOpen }) {
  const [section, setSection] = useState('pending');
  const headingId = useId();
  const { cases, empty, label } = sections[section];
  const action = section === 'pending' ? 'Review' : 'View decision';

  return <section className="admin-panel fallback-leave__queue" aria-labelledby={headingId}>
    <div className="fallback-leave__queue-header">
      <SectionHeading id={headingId} title="Fallback requests" icon={CalendarCheck} />
      <PreviewTabs tabs={tabs} selected={section} onSelect={setSection} />
    </div>
    {cases.length ? <ul className="fallback-leave__cases" aria-label={`${label} fallback requests`} role="list">
      {cases.map(request => <li key={request.id}>
        <RequestIdentity request={request} />
        <RouteReason request={request} />
        <dl className="fallback-leave__timing">
          <div><dt>Requested dates</dt><dd><RequestDates request={request} /></dd></div>
          <div><dt className="nx-sr-only">Requested hours</dt><dd><strong>{hoursLabel(request.hours)}</strong></dd></div>
        </dl>
        <div className="fallback-leave__controls">
          <RequestStatus request={request} />
          <button className="admin-button" type="button" aria-haspopup="dialog"
            aria-label={`${action} ${request.id} for ${request.employee?.name ?? 'employee'}`}
            onClick={() => onOpen(request)}>{action}<ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      </li>)}
    </ul> : <PreviewFeedback title={empty} />}
  </section>;
}

function DialogContext({ request }) {
  return <>
    <div className="fallback-leave__dialog-context"><RouteReason request={request} detail /></div>
    <div className="fallback-leave__dialog-identity">
      <RequestIdentity request={request} />
      <span className="admin-sample">Sample data</span>
    </div>
  </>;
}

function DecisionConfirmation({ request, action, onClose }) {
  const hintId = useId();
  const { title, command } = decisions[action];

  return <PreviewDialog title={title} variant="confirmation" onClose={onClose}
    className="nx-preview-dialog nx-preview-dialog--confirmation fallback-leave__sheet">
    <DialogContext request={request} />
    <LabeledRows rows={[
      ['Requested dates', <RequestDates request={request} />],
      ['Requested hours', hoursLabel(request.hours)],
    ]} />
    <PreviewForm>
      <div className="fallback-leave__decision-reason">
        <h3>Sample decision reason</h3>
        <p>{request.decisionReasons?.[action] ?? 'Reason unavailable'}</p>
      </div>
      <div className="fallback-leave__confirm-actions">
        <button type="button" className="admin-button" onClick={onClose}>Back to request</button>
        <button type="button" className="admin-button" disabled aria-describedby={hintId}>{command}</button>
        <p id={hintId}>Submitting a leave decision is unavailable in this preview.</p>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

function CaseDetail({ request, onClose }) {
  const [action, setAction] = useState(null);
  const { decision, decisionReasons } = request;
  const canPreviewDecision = request.status === 'Pending review' && Boolean(decisionReasons);
  const recordedDecision = decision ? [
    ['Decision recorded', <time dateTime={decision.at}>{decision.atLabel}</time>],
    ['Decision reason', decision.reason],
  ] : [];

  return <>
    <PreviewDialog title={canPreviewDecision ? 'Review fallback request' : 'Fallback decision'} onClose={onClose}
      className="nx-preview-dialog fallback-leave__sheet">
      <DialogContext request={request} />
      <LabeledRows rows={[
        ['Status', <RequestStatus request={request} />],
        ['Requested dates', <RequestDates request={request} />],
        ['Requested hours', hoursLabel(request.hours)],
        ['Routed to fallback', request.routedAt && <time dateTime={request.routedAt}>{request.routedAtLabel}</time>],
        ['Request reason', request.requestReason],
        ...recordedDecision,
      ]} />
      {canPreviewDecision && <div className="fallback-leave__review-actions">
        {Object.entries(decisions).map(([id, { review, icon: Icon }]) => <button key={id} type="button" className="admin-button"
          aria-haspopup="dialog" onClick={() => setAction(id)}><Icon size={16} aria-hidden="true" />{review}</button>)}
      </div>}
    </PreviewDialog>
    {canPreviewDecision && action && <DecisionConfirmation request={request} action={action} onClose={() => setAction(null)} />}
  </>;
}

export function FallbackLeaveApprovals({ state = 'ready' }) {
  const { permissions } = useAuth();
  const [request, setRequest] = useState(null);

  if (!canAccess(fallbackRoute, permissions)) return null;

  return <AdminPage title="Fallback Leave Approvals" state={state} className="fallback-leave"
    empty="No leave requests have been routed to fallback review.">
    <RoutingContext />
    <CaseQueue onOpen={setRequest} />
    {request && <CaseDetail request={request} onClose={() => setRequest(null)} />}
  </AdminPage>;
}
