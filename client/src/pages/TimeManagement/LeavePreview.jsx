import { useId, useState } from 'react';
import { CalendarDays, CalendarPlus, ChevronRight, ClipboardList, Paperclip, Wallet } from 'lucide-react';
import { dismissRecord } from '../../hooks/useNavigation.js';
import {
  LabeledRows, MetricRow, PreviewAction, PreviewDialog, PreviewFeedback,
  PreviewField, PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { sampleDecemberHolidays, sampleLongWeekends } from '../../data/sampleHolidays.js';
import {
  sampleLeaveBalance, sampleLeaveCancellationReason, sampleLeaveForm, sampleLeaveHistory,
  sampleLeaveHourOptions, sampleLeaveRequests, sampleLeaveTypeOptions,
} from '../../data/sampleLeave.js';
import TimeManagementTabs from './TimeManagementTabs.jsx';
import './LeavePreview.css';

const requestTabs = [
  { id: 'pending', label: 'Pending', empty: 'No pending leave requests', records: sampleLeaveRequests },
  { id: 'history', label: 'History', empty: 'No leave request history', records: sampleLeaveHistory },
];

const feedback = {
  skeleton: ['Loading leave information', 'Balances, requests and holidays would appear here.'],
  error: ['Leave information could not be displayed', 'Balances and requests are unavailable in this example.'],
  unavailable: ['Leave information unavailable', 'No balance or request information is available for this example.'],
};

function LeaveBalances() {
  const heading = useId();
  const { date, dateLabel, period, totalHours, types } = sampleLeaveBalance;

  return <section className="attendance-preview-panel leave-preview-balances" aria-labelledby={heading}>
    <div className="leave-preview-balances-header">
      <div>
        <SectionHeading icon={Wallet} title="Leave balances" id={heading} />
        <p className="attendance-preview-meta">{period} · As of <time dateTime={date}>{dateLabel}</time></p>
      </div>
      <dl className="leave-preview-total">
        <MetricRow label="Total available" value={totalHours} unit="hours" />
      </dl>
    </div>
    <dl className="leave-preview-balance-types">
      {types.map(type => <MetricRow key={type.id} label={type.label} value={type.hours} unit="hours" />)}
    </dl>
    <p className="attendance-preview-meta">Balances reflect approved leave.</p>
  </section>;
}

function LeaveStatus({ record }) {
  return <PreviewStatus tone={record.tone === 'attention' ? 'warning' : record.tone}>
    {record.status ?? 'Status unavailable'}
  </PreviewStatus>;
}

function LeaveRequests({ empty, onOpen, onNew, initialRecord }) {
  const heading = useId();
  const tabsId = useId();
  const [selected, setSelected] = useState('pending');

  return <section className="attendance-preview-panel leave-preview-requests" aria-labelledby={heading}>
    <div className="leave-preview-requests-header">
      <SectionHeading icon={ClipboardList} title="Leave requests" id={heading} />
      <button type="button" className="leave-preview-primary" aria-haspopup="dialog" onClick={onNew}>
        <CalendarPlus size={17} aria-hidden="true" /> New leave request
      </button>
    </div>
    <TimeManagementTabs id={tabsId} label="Leave request views" tabs={requestTabs} selected={selected}
      onSelect={setSelected} className="leave-preview-request-tabs" />
    {requestTabs.map(tab => <div key={tab.id} id={`${tabsId}-panel-${tab.id}`} role="tabpanel"
      aria-labelledby={`${tabsId}-tab-${tab.id}`} tabIndex={0} hidden={selected !== tab.id}>
      {selected === tab.id && (empty || !tab.records.length
        ? <PreviewFeedback title={tab.empty} />
        : <ul className="leave-preview-request-list" role="list">
          {tab.records.map(record => <li key={record.id}>
            <div className="leave-preview-request-copy">
              <strong>{record.title ?? 'Leave type unavailable'}</strong>
              <span>{record.id}</span>
              <time dateTime={record.date}>{record.fullDateLabel ?? 'Date unavailable'}</time>
              <span>{record.summary ?? 'Hours unavailable'}</span>
            </div>
            <LeaveStatus record={record} />
            <button type="button" className="leave-preview-detail" aria-haspopup="dialog" autoFocus={record === initialRecord}
              aria-label={`Details for ${record.title}, ${record.id}`} onClick={() => onOpen(record, tab.id === 'pending')}>
              Details <ChevronRight size={16} aria-hidden="true" />
            </button>
          </li>)}
        </ul>)}
    </div>)}
  </section>;
}

function LeaveHolidays() {
  const heading = useId();

  return <section className="attendance-preview-panel" aria-labelledby={heading}>
    <SectionHeading icon={CalendarDays} title="Upcoming holidays" id={heading} />
    <p className="attendance-preview-meta">December 2026 · Philippines</p>
    <ul className="leave-preview-date-list" role="list">
      {sampleDecemberHolidays.map(holiday => <li key={holiday.id}>
        <div>
          <strong>{holiday.title}</strong>
          <time dateTime={holiday.date}>{holiday.dateLabel}</time>
        </div>
        <PreviewStatus>{holiday.paid ? 'Paid holiday' : 'Unpaid holiday'}</PreviewStatus>
      </li>)}
    </ul>
  </section>;
}

function LongWeekends() {
  const heading = useId();

  return <section className="attendance-preview-panel" aria-labelledby={heading}>
    <SectionHeading icon={CalendarDays} title="Long weekends" id={heading} />
    <p className="attendance-preview-meta">Philippines · Saturday–Sunday schedule</p>
    <ul className="leave-preview-date-list" role="list">
      {sampleLongWeekends.map(weekend => <li key={weekend.startDate}>
        <div>
          <strong>{weekend.title}</strong>
          <p className="leave-preview-date-range">
            <time dateTime={weekend.startDate}>{weekend.startLabel}</time>
            {' – '}
            <time dateTime={weekend.endDate}>{weekend.endLabel}</time>
          </p>
        </div>
        <PreviewStatus>{weekend.days} days</PreviewStatus>
      </li>)}
    </ul>
  </section>;
}

function LeaveCancellation({ record, onClose }) {
  return <PreviewDialog title={`Cancel leave request ${record.id}?`} onClose={onClose}
    className="nx-preview-dialog nx-preview-dialog--confirmation attendance-preview-dialog leave-preview-dialog">
    <span className="attendance-preview-sample">Sample data</span>
    <p className="leave-preview-consequence">
      Cancelling would withdraw the {record.title?.toLowerCase()} request for {record.fullDateLabel} from review.
    </p>
    <PreviewForm>
      <PreviewField label="Cancellation reason" value={sampleLeaveCancellationReason} />
      <div className="leave-preview-form-actions">
        <button type="button" className="leave-preview-secondary" onClick={onClose}>Back to request</button>
        <PreviewAction explanation="Cancellation is unavailable in this preview.">Cancel leave request</PreviewAction>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

function LeaveDetail({ record, canPreviewCancellation, onClose }) {
  const [confirm, setConfirm] = useState(false);

  return <>
    <PreviewDialog title={`Leave request ${record.id}`} onClose={onClose}
      className="nx-preview-dialog attendance-preview-dialog leave-preview-dialog">
      <div className="attendance-preview-dialog-meta">
        <span className="attendance-preview-sample">Sample data</span>
        <LeaveStatus record={record} />
      </div>
      <LabeledRows rows={[[ 'Leave type', record.title], ...(record.fields ?? [])]} />
      {canPreviewCancellation && <button type="button" className="leave-preview-secondary leave-preview-cancellation"
        aria-haspopup="dialog" onClick={() => setConfirm(true)}>Review cancellation</button>}
    </PreviewDialog>
    {canPreviewCancellation && confirm && <LeaveCancellation record={record} onClose={() => setConfirm(false)} />}
  </>;
}

function LeaveRequestForm({ onClose }) {
  const attachmentsHint = useId();
  const reasonId = useId();
  const { startDate, endDate, hours, reviewPath } = sampleLeaveForm;
  const [type, setType] = useState(sampleLeaveForm.type);
  const reasonRequired = sampleLeaveTypeOptions.some(option => option.id === type && option.requiresReason);

  return <PreviewDialog title="New leave request" onClose={onClose}
    className="nx-preview-dialog attendance-preview-dialog leave-preview-dialog">
    <span className="attendance-preview-sample">Sample data</span>
    <PreviewForm>
      <label className="nx-preview-field leave-preview-form-field">
        <span>Leave type</span>
        <select value={type} onChange={event => setType(event.target.value)}>
          {sampleLeaveTypeOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>
      </label>
      <div className="leave-preview-form-grid">
        <label className="nx-preview-field leave-preview-form-field">
          <span>Start date</span>
          <input type="date" defaultValue={startDate} />
        </label>
        <label className="nx-preview-field leave-preview-form-field">
          <span>End date</span>
          <input type="date" defaultValue={endDate} />
        </label>
        <label className="nx-preview-field leave-preview-form-field">
          <span>Requested hours</span>
          <select defaultValue={hours}>
            {sampleLeaveHourOptions.map(option => <option key={option} value={option}>{option} {option === 1 ? 'hour' : 'hours'}</option>)}
          </select>
        </label>
        <PreviewField label="Review path" value={reviewPath} />
      </div>
      <div className="nx-preview-field leave-preview-form-field">
        <div className="leave-preview-reason-label">
          <label htmlFor={reasonId}>Reason</label>
          <small aria-hidden="true">{reasonRequired ? 'Required' : 'Optional'}</small>
        </div>
        <textarea id={reasonId} rows={3} required={reasonRequired} />
      </div>
      <fieldset className="leave-preview-attachments" aria-describedby={attachmentsHint}>
        <legend>Attachments</legend>
        <button type="button" className="leave-preview-secondary" aria-describedby={attachmentsHint} disabled>
          <Paperclip size={16} aria-hidden="true" /> Add attachment
        </button>
        <p id={attachmentsHint}>File selection is unavailable in this preview.</p>
      </fieldset>
      <div className="leave-preview-form-actions">
        <button type="button" className="leave-preview-secondary" onClick={onClose}>Cancel</button>
        <PreviewAction explanation="Submitting a leave request is unavailable in this preview.">Submit leave request</PreviewAction>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

// The protected Time management route grants this panel and its openers through time.self.
// Exceptional states are for isolated renders.
export default function LeavePreview({ state = 'populated', initialRecord }) {
  const [dialog, setDialog] = useState(initialRecord ? { record: initialRecord, canPreviewCancellation: true } : null);
  function onClose() {
    dismissRecord(dialog?.record?.id, 'leave');
    setDialog(null);
  }

  if (state !== 'populated' && state !== 'empty') {
    const [title, description] = feedback[state] ?? feedback.unavailable;
    return <div className="attendance-preview-panel">
      <PreviewFeedback kind={state} title={title}>{description}</PreviewFeedback>
      {state === 'skeleton' && <div className="attendance-preview-skeleton" aria-hidden="true"><span /><span /><span /></div>}
    </div>;
  }

  return <div className="leave-preview">
    <LeaveBalances />
    <div className="leave-preview-activity">
      <LeaveRequests empty={state === 'empty'} initialRecord={initialRecord}
        onOpen={(record, canPreviewCancellation) => setDialog({ record, canPreviewCancellation })}
        onNew={() => setDialog({ newRequest: true })} />
      <div className="leave-preview-calendar">
        <LeaveHolidays />
        <LongWeekends />
      </div>
    </div>
    {state === 'populated' && dialog?.record && <LeaveDetail record={dialog.record}
      canPreviewCancellation={dialog.canPreviewCancellation} onClose={onClose} />}
    {dialog?.newRequest && <LeaveRequestForm onClose={onClose} />}
  </div>;
}
