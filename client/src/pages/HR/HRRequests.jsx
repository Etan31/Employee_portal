import { useId, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ClipboardList, Inbox } from 'lucide-react';
import {
  LabeledRows, PreviewDialog, PreviewFeedback, PreviewOptions, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { requestStatusTones, requestSummary } from '../../data/workspace/hr.js';
import { hrRequestCases, requestCategoryOptions, requestStatusOptions } from '../../data/workspace/hr.js';
import { dismissRecord } from '../../hooks/useNavigation.js';
import { HRPage } from './HRPage.jsx';
import './HRRequests.css';

function RequestStatus({ status }) {
  return <PreviewStatus tone={requestStatusTones[status]}>{status}</PreviewStatus>;
}

function CaseDate({ update }) {
  return <time dateTime={update.date}>{update.dateLabel}</time>;
}

function RequestQueue({ selected, onOpen, initialCase }) {
  const headingId = useId();
  return <section className="hr-panel hr-requests__queue" aria-labelledby={headingId}>
    <SectionHeading id={headingId} icon={Inbox} title="Request queue" />
    <dl className="hr-requests__counts" aria-label="Queue summary">
      <div><dt>Open</dt><dd>{requestSummary.open ?? 'Unavailable'}</dd></div>
      <div><dt>Closed</dt><dd>{requestSummary.closed ?? 'Unavailable'}</dd></div>
      <div><dt>Total</dt><dd>{requestSummary.total ?? 'Unavailable'}</dd></div>
    </dl>
    <div className="hr-requests__options" role="group" aria-label="Queue options">
      <PreviewOptions label="Category" options={requestCategoryOptions} />
      <PreviewOptions label="Status" options={requestStatusOptions} />
    </div>
    {!hrRequestCases.length && <PreviewFeedback title="There are no HR requests to show." />}
    <ul className="hr-requests__cases" role="list">
      {hrRequestCases.map(request => <li key={request.id}>
        <button type="button" className="hr-button hr-requests__case" aria-current={request === selected || undefined}
          autoFocus={request === initialCase} aria-label={`View case ${request.id}, ${request.subject}`}
          aria-describedby={`${headingId}-${request.id}-status ${headingId}-${request.id}-requester`}
          onClick={() => onOpen(request)}>
          <span className="hr-requests__case-body">
            <span className="hr-requests__case-meta">
              <span>{request.id}</span><span id={`${headingId}-${request.id}-status`}><RequestStatus status={request.status} /></span>
            </span>
            <strong>{request.subject}</strong>
            <span className="hr-requests__case-meta" id={`${headingId}-${request.id}-requester`}>
              <span>{request.requester}</span><CaseDate update={request.timeline[0]} />
            </span>
          </span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </li>)}
    </ul>
  </section>;
}

function CaseTimeline({ timeline }) {
  return <div className="hr-requests__history">
    <h3>Case timeline</h3>
    <ol className="hr-requests__timeline" role="list">
      {timeline.map((update, index) => <li key={update.title}>
        <details open={index === 0}>
          <summary tabIndex={0}>
            <span><CaseDate update={update} /><strong>{update.title}</strong></span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <p>{update.description}</p>
        </details>
      </li>)}
    </ol>
  </div>;
}

function CaseDetails({ request, showSubject = true }) {
  return <div className="hr-requests__details">
    <div className="hr-requests__identity">
      <div>
        <span className="hr-requests__reference">{request.id}</span>
        {showSubject && <h3 aria-live="polite">{request.subject}</h3>}
      </div>
      <RequestStatus status={request.status} />
    </div>
    <LabeledRows rows={[
      ['Requester', request.requester],
      ['Category', request.category],
      ['Case owner', request.owner],
      ['Opened', <CaseDate update={request.timeline[0]} />],
    ]} />
    <CaseTimeline key={request.id} timeline={request.timeline} />
  </div>;
}

export function HRRequests({ state = 'ready', initialItemId }) {
  const detailId = useId();
  const inlineDetail = useRef(null);
  const initialCase = hrRequestCases.find(request => request.id === initialItemId);
  const [selected, setSelected] = useState(initialCase ?? hrRequestCases[0]);
  const [sheetOpen, setSheetOpen] = useState(Boolean(initialCase));

  function openCase(request) {
    setSelected(request);
    if (!inlineDetail.current?.getClientRects().length) setSheetOpen(true);
  }

  function closeCase() {
    dismissRecord(selected?.id);
    setSheetOpen(false);
  }

  return <HRPage title="HR Requests" state={state}
    empty="There are no HR requests to show." className="hr-requests">
    <div className="hr-requests__layout">
      <RequestQueue selected={selected} onOpen={openCase} initialCase={initialCase} />
      <section className="hr-panel hr-requests__detail" ref={inlineDetail} aria-labelledby={detailId}>
        <SectionHeading id={detailId} icon={ClipboardList} title="Case details" />
        {selected ? <CaseDetails request={selected} /> : <PreviewFeedback title="No case selected." />}
      </section>
    </div>
    {sheetOpen && selected && <PreviewDialog title={selected.subject} onClose={closeCase}
      className="nx-preview-dialog hr-requests__sheet">
      <CaseDetails request={selected} showSubject={false} />
    </PreviewDialog>}
  </HRPage>;
}
