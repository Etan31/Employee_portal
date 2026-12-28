import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewForm, PreviewStatus,
} from '../../components/PreviewUI.jsx';
import './AttendanceDetails.css';

function CorrectionReview({ request }) {
  const punch = request.punchLabel.toLowerCase();
  return <section className="mgr-exceptions__correction">
    <div className="mgr-exceptions__request">
      <h3>Correction {request.id}</h3>
      <PreviewStatus>{request.status}</PreviewStatus>
    </div>
    <p>{request.reason}</p>
    <dl className="mgr-exceptions__comparison">
      <div>
        <dt>Recorded {punch}</dt>
        <dd>{request.day[request.punch] ?? 'Missing'}</dd>
      </div>
      <div>
        <dt>Proposed {punch}</dt>
        <dd>{request.proposedTime ?? 'Unavailable'}</dd>
      </div>
    </dl>
    {request.status === 'Under review' && <PreviewForm>
      <div className="mgr-exceptions__decisions">
        <PreviewAction explanation="Applying changes is unavailable in this preview.">
          Approve correction
        </PreviewAction>
        <PreviewAction explanation="Decisions are unavailable for sample requests.">
          Reject correction
        </PreviewAction>
      </div>
    </PreviewForm>}
  </section>;
}

export function AttendanceDetails({ member, record, onClose }) {
  return <PreviewDialog title="Attendance details" onClose={onClose}>
    <div className="mgr-exceptions__review">
      <div className="mgr-exceptions__request">
        <div className="mgr-exceptions__identity">
          <strong>{member.name}</strong>
          <span><time dateTime={record.date}>{record.dateLabel} {record.date.slice(0, 4)}</time> · PHT</span>
        </div>
        <span className="mgr-sample">Sample data</span>
      </div>
      <LabeledRows rows={[
        ['Punch issue', <PreviewStatus tone="warning">{record.status}</PreviewStatus>],
        ...(record.exceptionId ? [['Exception', record.exceptionId]] : []),
        ['Scheduled shift', member.shift],
        ['Recorded clock-in', record.clockIn ?? 'Missing'],
        ['Recorded clock-out', record.clockOut ?? 'Missing'],
      ]} />
      {record.correction ? <CorrectionReview request={record.correction} /> :
        <PreviewFeedback title="No linked correction">No punch change has been proposed for this day.</PreviewFeedback>}
    </div>
  </PreviewDialog>;
}
