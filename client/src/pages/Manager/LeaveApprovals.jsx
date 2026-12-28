import { useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ClipboardList, Paperclip, X } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewForm, PreviewStatus, PreviewTable,
  PreviewTabs, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { pastLeave, pendingLeave } from '../../data/sampleManager.js';
import { ManagerPage } from './ManagerPage.jsx';
import './LeaveApprovals.css';

const sections = {
  pending: { label: 'Pending', caption: 'Pending leave requests', records: pendingLeave, empty: 'No pending leave requests.' },
  past: { label: 'Past decisions', caption: 'Past leave decisions', records: pastLeave, empty: 'No past leave decisions.' },
};

const tabs = Object.entries(sections).map(([id, { label, records }]) => ({
  id,
  label: `${label} (${records.length})`,
}));

const columns = [
  { key: 'request', label: 'Request' },
  { key: 'status', label: 'Status and review' },
];

const decisions = {
  approval: { title: 'Approve this request?', command: 'Approve request', icon: Check },
  rejection: { title: 'Reject this request?', command: 'Reject request', icon: X },
};

const statusTones = { 'Awaiting approval': 'warning', Approved: 'positive', Rejected: 'danger' };

function LeaveStatus({ status }) {
  return <PreviewStatus tone={statusTones[status]}>{status}</PreviewStatus>;
}

function hoursLabel(hours) {
  return hours == null ? null : `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

function LeaveRequestFacts({ request }) {
  return <LabeledRows rows={[
    ['Leave type', request.type],
    ['Requested dates', request.dates],
    ['Requested hours', hoursLabel(request.hours)],
  ]} />;
}

function RequestReason({ request }) {
  return <div className="mgr-leave__reason">
    <h3>Request reason</h3>
    <p>{request.reason ?? 'Unavailable'}</p>
  </div>;
}

function RejectionForm({ onClose }) {
  const id = useId();
  const attachment = useRef(null);
  const [fileName, setFileName] = useState('');
  const [showError, setShowError] = useState(false);
  const error = 'Enter a reason.';
  const extension = fileName.lastIndexOf('.');

  function removeFile() {
    attachment.current.value = '';
    setFileName('');
    attachment.current.focus();
  }

  return <PreviewForm>
    <div className="mgr-leave__rejection">
      <div className="mgr-leave__field">
        <div className="mgr-leave__reason-label">
          <label htmlFor={`${id}-reason`}>Reason for rejection</label>{' '}
          {showError ? <span id={`${id}-error`} role="alert">{error}</span> : <span>(required)</span>}
        </div>
        <textarea id={`${id}-reason`} rows={3} required
          placeholder="Explain why you can’t approve this leave request."
          aria-invalid={showError} aria-describedby={showError ? `${id}-error` : undefined}
          onChange={event => {
            const empty = !event.target.value.trim();
            event.target.setCustomValidity(empty ? error : '');
            if (!empty) setShowError(false);
          }}
          onBlur={event => setShowError(!event.target.validity.valid)} />
      </div>
      <div className="mgr-leave__field">
        <label htmlFor={`${id}-file`}>Attachment <span>(optional)</span></label>
        <div className="mgr-leave__attachment">
          <div className="mgr-leave__picker">
            <Paperclip size={16} aria-hidden="true" />
            <span className="mgr-leave__filename" aria-hidden="true">
              <span>{extension > 0 ? fileName.slice(0, extension) : fileName || 'Choose file'}</span>
              {extension > 0 && <span>{fileName.slice(extension)}</span>}
            </span>
            <input type="file" id={`${id}-file`} ref={attachment}
              aria-describedby={`${id}-notice`} title={fileName || 'Choose file'}
              onChange={event => setFileName(event.target.files[0]?.name ?? '')} />
          </div>
          {fileName && <button type="button" className="mgr-button" onClick={removeFile}
            aria-label="Remove attachment">Remove</button>}
        </div>
      </div>
      <p id={`${id}-notice`}>Files stay on this device. Closing this preview clears both fields.</p>
      <div className="mgr-leave__reject-actions">
        <button type="button" className="mgr-button" onClick={onClose}>Cancel</button>
        <PreviewAction explanation="Decisions are unavailable for sample requests.">
          {decisions.rejection.command}
        </PreviewAction>
      </div>
    </div>
  </PreviewForm>;
}

function DecisionConfirmation({ request, decision, onClose }) {
  const { title, command } = decisions[decision];
  const rejecting = decision === 'rejection';
  return <PreviewDialog title={title} variant={rejecting ? 'detail' : 'confirmation'} onClose={onClose}
    bodyClassName={rejecting ? 'nx-preview-dialog__body mgr-leave__reject-body' : undefined}>
    <div className="mgr-leave__detail-header">
      <div className="mgr-leave__identity"><strong>{request.name}</strong><span>{request.id}</span></div>
      <span className="mgr-sample">Sample data</span>
    </div>
    <LeaveRequestFacts request={request} />
    <RequestReason request={request} />
    {rejecting ? <RejectionForm onClose={onClose} /> : <>
      <PreviewAction explanation="Decisions are unavailable for sample requests.">{command}</PreviewAction>
      <button type="button" className="mgr-button" onClick={onClose}>Cancel</button>
    </>}
  </PreviewDialog>;
}

export function LeaveApprovals({ state }) {
  const [section, setSection] = useState('pending');
  const [request, setRequest] = useState(pendingLeave[0]);
  const [decision, setDecision] = useState(null);
  const rowButton = useRef(null);
  const detailHeading = useRef(null);
  const headingId = useId();
  const detailId = useId();
  const pending = section === 'pending';
  const { caption, records, empty } = sections[section];

  function selectSection(next) {
    if (next === section) return;
    setSection(next);
    setRequest(sections[next].records[0]);
  }

  function openRequest(item) {
    setRequest(item);
    detailHeading.current?.focus();
  }

  function closeRequest() {
    setRequest(null);
    rowButton.current?.focus();
  }

  const rows = records.map(item => ({
    id: item.id,
    request: <div className="mgr-leave__summary">
      <div><strong>{item.name}</strong><span>{item.type}</span></div>
      <div><span>{item.dates}</span><span>{hoursLabel(item.hours) ?? 'Hours unavailable'}</span></div>
    </div>,
    status: <div className="mgr-leave__row-controls">
      <LeaveStatus status={item.status} />
      <button type="button" className="mgr-leave__row-action"
        ref={request?.id === item.id ? rowButton : undefined}
        aria-label={`${pending ? 'Review' : 'View'} request ${item.id} for ${item.name}`}
        aria-controls={detailId} aria-expanded={request?.id === item.id}
        onClick={() => openRequest(item)}>
        {pending ? 'Review' : 'View'} <ArrowRight size={15} aria-hidden="true" />
      </button>
    </div>,
  }));

  return <ManagerPage title="Leave Approvals" state={state} empty="No leave requests to review." className="mgr-leave">
    <div className="mgr-leave__layout">
      <section className="mgr-panel mgr-leave__queue" aria-labelledby={headingId}>
        <SectionHeading id={headingId} title="Requests" icon={ClipboardList} />
        <PreviewTabs tabs={tabs} selected={section} onSelect={selectSection} />
        <PreviewTable caption={caption} columns={columns} rows={rows} empty={empty} />
      </section>

      <section id={detailId} className="mgr-panel mgr-leave__detail" aria-labelledby={`${detailId}-heading`}>
        <h2 id={`${detailId}-heading`} ref={detailHeading} tabIndex={-1}>Request details</h2>
        {request ? <>
          <div className="mgr-leave__detail-header">
            <div className="mgr-leave__identity"><strong>{request.name}</strong><span>{request.id}</span></div>
            <LeaveStatus status={request.status} />
          </div>
          <LeaveRequestFacts request={request} />
          <RequestReason request={request} />
          {pending && <div className="mgr-leave__decision-actions">
            {Object.entries(decisions).map(([action, { icon: Icon }]) => <button key={action} type="button"
              className="mgr-button" aria-haspopup="dialog" onClick={() => setDecision(action)}>
              <Icon size={16} aria-hidden="true" /> Review {action}
            </button>)}
          </div>}
          <button type="button" className="mgr-leave__back" onClick={closeRequest}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to requests
          </button>
        </> : <PreviewFeedback title="Select a request to view its details." />}
      </section>
    </div>
    {request && decision && <DecisionConfirmation request={request} decision={decision} onClose={() => setDecision(null)} />}
  </ManagerPage>;
}
