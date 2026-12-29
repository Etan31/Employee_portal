import { useId, useState } from 'react';
import { Building2, ChevronRight, ContactRound, Copy, List, MessageSquare, Rows3, Search, UsersRound } from 'lucide-react';
import { LabeledRows, PreviewDialog, PreviewFeedback, PreviewForm, PreviewOptions } from '../../components/PreviewUI.jsx';
import { sampleDirectory, samplePeople } from '../../data/samplePeople.js';
import './Employees.css';

function WorkEmail({ person }) {
  const domainStart = person.email.lastIndexOf('@') + 1;
  return <span className="edir-work-email">
    {person.email.slice(0, domainStart)}<span className="edir-email-ending">
      {person.email.slice(domainStart)}
      <button type="button" className="edir-copy-email" aria-label={`Copy work email for ${person.name} (preview)`} title="Copy email (preview)">
        <Copy size={16} aria-hidden="true" />
      </button>
    </span>
  </span>;
}

function SlackUsername({ person }) {
  return <button type="button" className="edir-slack" aria-label={`Copy Slack username for ${person.name} (preview)`} title="Copy Slack username (preview)">
    <MessageSquare size={14} aria-hidden="true" />
    <span>{person.slackUsername}</span>
    <Copy size={13} aria-hidden="true" />
  </button>;
}

function EmployeeContactDialog({ person, onClose }) {
  return <PreviewDialog title={person.name} onClose={onClose} className="nx-preview-dialog edir-dialog">
    <p className="edir-sample">Sample data</p>
    <div className="edir-contact-identity">
      <span className="edir-avatar edir-avatar--large" aria-hidden="true">{person.initials}</span>
      <div><p className="edir-contact-title">{person.title}</p><p className="edir-secondary">{person.department}</p></div>
    </div>
    <section aria-labelledby="edir-contact-heading">
      <h3 id="edir-contact-heading">Work details</h3>
      <LabeledRows rows={[
        ['Department', person.department], ['Team', person.team],
        ['Reporting manager', person.managerName ?? 'Manager not assigned'],
        ['Work email', <WorkEmail person={person} />], ['Slack username', <SlackUsername person={person} />],
        ['Work location', person.location],
      ]} />
    </section>
    <p className="edir-guidance">Fictional work contact. Email and Slack actions are unavailable in this preview.</p>
    <button type="button" className="edir-button edir-dialog-done" onClick={onClose}>Close contact</button>
  </PreviewDialog>;
}

function DirectoryFeedback({ state }) {
  const messages = {
    empty: ['No people to show', 'Work contacts would appear here when a directory is available.'],
    'no-results': ['No matching work contacts', 'No people match the illustrated search or department. Searching and filtering are unavailable in this preview.'],
    skeleton: ['Loading employee directory', 'Work names, departments and contact details would appear here.'],
    error: ['Directory could not be displayed', 'Work contacts are unavailable in this example. Contact HR through your usual internal channel for help.'],
    unavailable: ['Directory unavailable', 'No work directory is available in this example.'],
  };
  const [title, description] = messages[state];
  return <div className="edir-feedback">
    <PreviewFeedback kind={state === 'no-results' ? 'empty' : state} title={title}>{description}</PreviewFeedback>
    {state === 'skeleton' && <div className="edir-skeleton" aria-hidden="true">{[0, 1, 2].map(row => <div key={row}><span /><span /><span /></div>)}</div>}
  </div>;
}

// Exceptional variants are for isolated review renders, with no product state switch.
// The route supplies the real directory.read gate before this static view mounts.
export function EmployeesPreview({ state = 'populated' }) {
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [density, setDensity] = useState('compact');
  const guidanceId = useId();

  return <div className="edir-page">
    <header className="edir-page-heading">
      <h1>Employee directory</h1>
      <p>Get to know the people and teams you work with.</p>
    </header>

    <section className="edir-directory" data-density={density} aria-labelledby="edir-roster-heading">
      <header className="edir-roster-heading">
        <div><h2 id="edir-roster-heading"><UsersRound size={19} aria-hidden="true" />Work directory</h2><p>{state === 'populated' ? sampleDirectory.summary : 'Fictional work contacts'}</p></div>
        <div className="edir-roster-tools">
          <span className="edir-sample">Sample data</span>
          {state === 'populated' && <div className="edir-density" role="group" aria-label="Directory row spacing">
            <button type="button" aria-label="Compact rows" title="Compact rows" aria-pressed={density === 'compact'} onClick={() => setDensity('compact')}><List size={16} aria-hidden="true" /></button>
            <button type="button" aria-label="Comfortable rows" title="Comfortable rows" aria-pressed={density === 'comfortable'} onClick={() => setDensity('comfortable')}><Rows3 size={16} aria-hidden="true" /></button>
          </div>}
        </div>
      </header>

      <div className="edir-toolbar">
        <PreviewForm>
          <label className="edir-search"><span>Search people</span><span className="edir-search-field"><Search size={18} aria-hidden="true" />
            <input type="search" readOnly value={state === 'no-results' ? 'Taylor Green' : ''} placeholder="Search by name or job title" aria-describedby={guidanceId} />
          </span></label>
          <div className="edir-departments"><span>Department</span><PreviewOptions label="All departments" options={sampleDirectory.departments} /></div>
        </PreviewForm>
        <p className="edir-guidance" id={guidanceId}>Search and filtering are unavailable in this preview.{state === 'populated' && ' Open a contact to inspect their work details.'}</p>
      </div>

      {state !== 'populated' ? <DirectoryFeedback state={state} /> : <>
        <div className="edir-column-headings" aria-hidden="true"><span>Employee</span><span>Department</span><span>Work email &amp; Slack</span><span>Details</span></div>
        <ul className="edir-roster" aria-label="Sample work contacts">{samplePeople.map(person => <li key={person.id} className="edir-row">
          <div className="edir-person"><span className="edir-avatar" aria-hidden="true">{person.initials}</span><div><h3>{person.name}</h3><p className="edir-secondary">{person.title}</p></div></div>
          <p className="edir-department"><Building2 size={15} aria-hidden="true" /><span><span className="edir-mobile-label">Department</span>{person.department}</span></p>
          <div className="edir-email">
            <span className="edir-mobile-label">Work email &amp; Slack</span>
            <div><WorkEmail person={person} /></div>
            <SlackUsername person={person} />
          </div>
          <button type="button" className="edir-button" aria-label={`View work details for ${person.name}`} aria-haspopup="dialog" onClick={() => setSelectedPerson(person)}>
            <ContactRound size={16} aria-hidden="true" /><span>View contact</span><ChevronRight size={14} aria-hidden="true" />
          </button>
        </li>)}</ul>
        <footer className="edir-roster-footer">Work information only. All names and contact details are fictional.</footer>
      </>}
    </section>
    {state === 'populated' && selectedPerson && <EmployeeContactDialog person={selectedPerson} onClose={() => setSelectedPerson(null)} />}
  </div>;
}
