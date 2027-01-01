import { useId, useRef, useState } from 'react';
import { BriefcaseBusiness, Building2, ChevronDown, ChevronRight, ContactRound, Network, UsersRound } from 'lucide-react';
import { LabeledRows, PreviewDialog, PreviewFeedback, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { workforce } from '../../data/workspace/hr.js';
import { HRPage } from './HRPage.jsx';
import './WorkRecords.css';

function RecordSection({ title, icon: Icon, rows, initiallyOpen }) {
  return <details className="hr-work-records__section" open={initiallyOpen}>
    <summary>
      <Icon size={18} aria-hidden="true" />
      <span>{title}</span>
      <ChevronDown size={16} aria-hidden="true" />
    </summary>
    <LabeledRows rows={rows} />
  </details>;
}

function WorkSummary({ person, showName = true }) {
  return <div className="hr-work-records__summary">
    <div className="hr-work-records__identity">
      <span className="hr-work-records__avatar hr-work-records__avatar--large" aria-hidden="true">{person.initials}</span>
      <div className="hr-work-records__identity-label">
        {showName && <h3 aria-live="polite">{person.name}</h3>}
        <p>{person.title ?? 'Job title unavailable'}</p>
      </div>
      <PreviewStatus tone={person.employmentStatus === 'Active' ? 'positive' : 'neutral'}>
        {person.employmentStatus ?? 'Status unavailable'}
      </PreviewStatus>
    </div>
    <div className="hr-work-records__sections" key={person.id}>
      <RecordSection title="Employment" icon={BriefcaseBusiness} initiallyOpen rows={[
        ['Employee ID', person.employeeNumber],
        ['Start date', person.startDateLabel],
      ]} />
      <RecordSection title="Reporting line" icon={Network} initiallyOpen rows={[
        ['Reporting manager', person.managerName ?? 'Manager not assigned'],
        ['Department', person.department],
        ['Team', person.team],
      ]} />
      <RecordSection title="Workplace" icon={Building2} rows={[
        ['Work location', person.location],
      ]} />
    </div>
  </div>;
}

export function WorkRecords({ state = 'ready' }) {
  const indexId = useId();
  const summaryId = useId();
  const inlineSummary = useRef(null);
  const [selected, setSelected] = useState(workforce[0]);
  const [sheetOpen, setSheetOpen] = useState(false);

  function openRecord(person) {
    setSelected(person);
    if (!inlineSummary.current?.getClientRects().length) setSheetOpen(true);
  }

  return <HRPage title="Employee Records" state={state}
    empty="There are no employee work records to show." className="hr-work-records">
    <div className="hr-work-records__layout">
      <section className="hr-panel hr-work-records__index" aria-labelledby={indexId}>
        <div className="hr-work-records__index-heading">
          <SectionHeading id={indexId} icon={UsersRound} title="Employee index" />
          <span>{workforce.length} employees</span>
        </div>
        {!workforce.length && <PreviewFeedback title="There are no employee work records to show." />}
        <ul className="hr-work-records__roster">
          {workforce.map(person => <li key={person.id}>
            <button className="hr-work-records__person" type="button"
              aria-current={person === selected ? 'true' : undefined}
              aria-label={`View work record for ${person.name}`} onClick={() => openRecord(person)}>
              <span className="hr-work-records__avatar" aria-hidden="true">{person.initials}</span>
              <span className="hr-work-records__person-label">
                <strong>{person.name}</strong>
                <span>{person.title ?? 'Job title unavailable'}</span>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </li>)}
        </ul>
      </section>
      <section className="hr-panel hr-work-records__detail" ref={inlineSummary} aria-labelledby={summaryId}>
        <SectionHeading id={summaryId} icon={ContactRound} title="Work record" />
        {selected ? <WorkSummary person={selected} /> : <PreviewFeedback title="No employee selected." />}
      </section>
    </div>
    {sheetOpen && selected && <PreviewDialog title={selected.name} onClose={() => setSheetOpen(false)}
      className="nx-preview-dialog hr-work-records__sheet">
      <WorkSummary person={selected} showName={false} />
    </PreviewDialog>}
  </HRPage>;
}
