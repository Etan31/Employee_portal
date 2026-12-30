import { useId, useState } from 'react';
import { CalendarDays, ChevronRight, FileClock, FilePlus2 } from 'lucide-react';
import { dismissRecord } from '../../hooks/useNavigation.js';
import {
  PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import {
  sampleAttendanceCorrectionForm, sampleAttendanceCorrectionHistory, sampleAttendanceWeek,
} from '../../data/sampleAttendance.js';
import './AttendanceCorrections.css';

const [featuredCorrection] = sampleAttendanceCorrectionHistory;
const feedback = {
  empty: ['No attendance corrections', 'Correction requests and their review status would appear here.'],
  skeleton: ['Loading corrections', 'Correction history and affected shifts would appear here.'],
  error: ['Correction history could not be displayed', 'Request history is unavailable in this example.'],
  unavailable: ['Corrections unavailable', 'There are no attendance shifts available for correction in this example.'],
};

function PunchComparison({ record }) {
  return <dl className="attendance-corrections-comparison">
    <div>
      <dt>Original {record.punchLabel.toLowerCase()}</dt>
      <dd>{record.day?.[record.punch] ?? 'Not recorded'}</dd>
    </div>
    <div>
      <dt>Proposed {record.punchLabel.toLowerCase()}</dt>
      <dd>{record.proposedTime ?? 'Unavailable'}</dd>
    </div>
  </dl>;
}

function CorrectionHistory({ state, onOpen, initialRecord }) {
  const heading = useId();
  const [title, description] = feedback[state] ?? feedback.unavailable;

  return <section className="attendance-preview-panel" aria-labelledby={heading}>
    <SectionHeading icon={FileClock} title="Correction history" id={heading} />
    {state === 'populated' ? <ul className="attendance-corrections-list">
      {sampleAttendanceCorrectionHistory.map(record => <li key={record.id}>
        <button type="button" aria-haspopup="dialog" autoFocus={record === initialRecord} onClick={() => onOpen(record)}>
          <span className="attendance-corrections-list-copy">
            <strong>{record.punchLabel} correction</strong>
            <span className="attendance-corrections-list-meta">
              <time dateTime={record.day?.date}>{record.day?.dateLabel ?? 'Date unavailable'}</time>
              <span aria-hidden="true">·</span> <span>{record.id}</span>
            </span>
          </span>
          <PreviewStatus tone={record.tone}>{record.status}</PreviewStatus>
          <ChevronRight size={16} aria-hidden="true" className="attendance-corrections-list-arrow" />
        </button>
      </li>)}
    </ul> : <div className="attendance-corrections-feedback">
      <PreviewFeedback kind={state} title={title}>{description}</PreviewFeedback>
      {state === 'skeleton' && <div className="attendance-preview-skeleton" aria-hidden="true"><span /><span /></div>}
    </div>}
  </section>;
}

function AffectedDay({ record }) {
  const heading = useId();

  return <section className="attendance-preview-panel" aria-labelledby={heading}>
    <SectionHeading icon={CalendarDays} title="Affected day" id={heading} />
    <div className="attendance-corrections-day">
      <div>
        <time dateTime={record.day?.date}>{record.dateLabel}</time>
        <p className="attendance-preview-meta">{record.id} · {sampleAttendanceWeek.timeZoneLabel}</p>
      </div>
      <PreviewStatus tone={record.day?.tone}>{record.day?.status ?? 'Unavailable'}</PreviewStatus>
    </div>
    <PunchComparison record={record} />
  </section>;
}

function CorrectionRequestPanel({ onOpen }) {
  const heading = useId();
  const { day, dateLabel } = sampleAttendanceCorrectionForm;

  return <section className="attendance-preview-panel attendance-corrections-request" aria-labelledby={heading}>
    <div>
      <SectionHeading title="Request a correction" id={heading} />
      <p className="attendance-preview-meta">Missing clock-out · <time dateTime={day?.date}>{dateLabel}</time></p>
    </div>
    <button className="attendance-corrections-open" type="button" aria-haspopup="dialog" onClick={onOpen}>
      <FilePlus2 size={17} aria-hidden="true" /> Open request form
    </button>
  </section>;
}

function CorrectionDetail({ record, onClose }) {
  return <PreviewDialog title={`Correction details · ${record.id}`} onClose={onClose}
    className="nx-preview-dialog attendance-preview-dialog attendance-corrections-dialog">
    <div className="attendance-preview-dialog-meta">
      <span className="attendance-preview-sample">Sample data</span>
      <PreviewStatus tone={record.tone}>{record.status}</PreviewStatus>
    </div>
    <p className="attendance-corrections-dialog-date"><time dateTime={record.day?.date}>{record.dateLabel}</time></p>
    <p className="attendance-preview-meta">{sampleAttendanceWeek.timeZoneLabel}</p>
    <PunchComparison record={record} />
    <dl className="attendance-corrections-reason">
      <dt>Reason</dt>
      <dd>{record.reason ?? 'Unavailable'}</dd>
    </dl>
  </PreviewDialog>;
}

function CorrectionRequestForm({ onClose }) {
  const reasonId = useId();
  const errorId = `${reasonId}-error`;
  const record = sampleAttendanceCorrectionForm;

  return <PreviewDialog title="Request an attendance correction" onClose={onClose} variant="form"
    className="nx-preview-dialog attendance-preview-dialog attendance-corrections-dialog">
    <span className="attendance-preview-sample">Sample data</span>
    <PreviewForm>
      <PreviewField label="Attendance date" value={record.dateLabel} />
      <p className="attendance-preview-meta">{sampleAttendanceWeek.timeZoneLabel}</p>
      <PunchComparison record={record} />
      <div className="nx-preview-field attendance-corrections-reason-field">
        <label htmlFor={reasonId}>Reason</label>
        <textarea id={reasonId} readOnly value={record.reason} rows={2} aria-invalid="true" aria-describedby={errorId} />
        <small id={errorId}>{record.reasonError}</small>
      </div>
      <div className="attendance-corrections-form-actions">
        <button type="button" className="attendance-corrections-cancel" onClick={onClose}>Cancel</button>
        <PreviewAction explanation="Submitting a correction is unavailable in this preview.">Submit correction</PreviewAction>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

// The Time management route gates this panel and all of its openers with time.self.
// The nondefault states are for isolated examples.
export default function AttendanceCorrections({ state = 'populated', initialRecord }) {
  const [dialog, setDialog] = useState(initialRecord ? { kind: 'detail', record: initialRecord } : null);
  function close() {
    dismissRecord(dialog?.record?.id, 'corrections');
    setDialog(null);
  }
  const populated = state === 'populated';
  const canShowRequest = populated || state === 'empty';

  return <div className={`attendance-corrections${canShowRequest ? ' attendance-corrections--split' : ''}`}>
    <CorrectionHistory state={state} initialRecord={initialRecord} onOpen={record => setDialog({ kind: 'detail', record })} />
    {canShowRequest && <div className="attendance-corrections-context">
      {populated && <AffectedDay record={featuredCorrection} />}
      <CorrectionRequestPanel onOpen={() => setDialog({ kind: 'request' })} />
    </div>}
    {populated && dialog?.kind === 'detail' && <CorrectionDetail record={dialog.record} onClose={close} />}
    {canShowRequest && dialog?.kind === 'request' && <CorrectionRequestForm onClose={close} />}
  </div>;
}
