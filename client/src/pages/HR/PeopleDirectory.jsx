import { useId, useState } from 'react';
import { Building2, ChevronRight, CircleCheck, Pencil, UsersRound } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewField, PreviewForm, PreviewOptions, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { activeHeadcount, departments, workforce } from '../../data/sampleHR.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { HRPage } from './HRPage.jsx';
import './PeopleDirectory.css';

const directoryRoute = ROUTES.find(({ id }) => id === 'hr/employees');
const editCapability = { permissions: ['employee.update_employment'] };
const statusTones = { Active: 'positive', Onboarding: 'warning', Offboarding: 'warning' };
const statusOptions = ['All statuses', ...new Set(workforce.map(person => person.employmentStatus).filter(Boolean))];
const departmentOptions = ['All departments', ...departments.map(({ name }) => name)];
const staffingTotals = [
  { label: 'Active employees', value: activeHeadcount, icon: CircleCheck },
  { label: 'Departments', value: departments.length, icon: Building2 },
];

function WorkforceSummary() {
  const headingId = useId();
  return <section className="hr-panel hr-directory__summary" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title="Staffing overview" icon={UsersRound} />
    <div className="hr-directory__summary-grid">
      <dl className="hr-directory__totals">
        {staffingTotals.map(({ label, value, icon: Icon }) => <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
          <Icon size={18} aria-hidden="true" />
        </div>)}
      </dl>
      <div className="hr-directory__departments">
        <h3>Headcount by department</h3>
        <dl>{departments.map(({ name, count }) => <div key={name}>
          <dt>{name}</dt>
          <dd>{count}</dd>
        </div>)}</dl>
      </div>
    </div>
  </section>;
}

function EmploymentStatus({ status }) {
  return <PreviewStatus tone={statusTones[status]}>{status ?? 'Unavailable'}</PreviewStatus>;
}

function PersonIdentity({ person }) {
  return <span className="hr-directory__person">
    <span className="hr-directory__avatar" aria-hidden="true">{person.initials}</span>
    <span>
      <strong>{person.name}</strong>
      <span className="hr-directory__title">{person.title ?? 'Unavailable'}</span>
    </span>
  </span>;
}

function DetailsButton({ person, onOpen }) {
  return <button type="button" className="hr-button hr-directory__details-button"
    aria-label={`View work details for ${person.name}`} aria-haspopup="dialog" onClick={() => onOpen(person)}>
    View details <ChevronRight size={16} aria-hidden="true" />
  </button>;
}

function DirectoryRoster({ onOpen }) {
  const headingId = useId();
  const hintId = useId();
  return <section className="hr-panel hr-directory__roster" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title="Employee roster" icon={Building2} />
    <div className="hr-directory__controls" role="group" aria-label="Roster filters" aria-describedby={hintId}>
      <PreviewOptions overlay label="Department · All" options={departmentOptions} />
      <PreviewOptions overlay label="Status · All" options={statusOptions} />
    </div>
    <p className="hr-directory__hint" id={hintId}>Filtering is unavailable in this preview.</p>
    <table className="nx-preview-table hr-directory__table">
      <caption className="nx-sr-only">Sample employee roster</caption>
      <thead><tr>
        <th scope="col">Employee</th>
        <th scope="col">Department</th>
        <th scope="col" className="hr-directory__wide-column">Reporting manager</th>
        <th scope="col" className="hr-directory__wide-column">Start date</th>
        <th scope="col">Status</th>
        <th scope="col"><span className="nx-sr-only">Details</span></th>
      </tr></thead>
      <tbody>{workforce.map(person => <tr key={person.id}>
        <th scope="row"><PersonIdentity person={person} /></th>
        <td>{person.department ?? 'Unavailable'}</td>
        <td className="hr-directory__wide-column">{person.managerName ?? 'Manager not assigned'}</td>
        <td className="hr-directory__wide-column">{person.startDateLabel ?? 'Unavailable'}</td>
        <td><EmploymentStatus status={person.employmentStatus} /></td>
        <td><DetailsButton person={person} onOpen={onOpen} /></td>
      </tr>)}</tbody>
    </table>
    <ul className="hr-directory__list" aria-label="Sample employee roster">
      {workforce.map(person => <li key={person.id}>
        <PersonIdentity person={person} />
        <dl className="hr-directory__list-fields">
          <div><dt>Department</dt><dd>{person.department ?? 'Unavailable'}</dd></div>
          <div><dt>Status</dt><dd><EmploymentStatus status={person.employmentStatus} /></dd></div>
        </dl>
        <DetailsButton person={person} onOpen={onOpen} />
      </li>)}
    </ul>
  </section>;
}

function WorkDetailsDialog({ person, canEdit, onClose }) {
  const [editing, setEditing] = useState(false);
  return <PreviewDialog title={person.name} onClose={onClose} className="nx-preview-dialog hr-directory__dialog">
    <span className="hr-sample">Sample data</span>
    <h3>Work details</h3>
    <LabeledRows rows={[
      ['Employee ID', person.employeeNumber],
      ['Job title', person.title],
      ['Department', person.department],
      ['Team', person.team],
      ['Reporting manager', person.managerName ?? 'Manager not assigned'],
      ['Employment status', <EmploymentStatus status={person.employmentStatus} />],
      ['Start date', person.startDateLabel],
      ['Work email', person.email],
      ['Work location', person.location],
    ]} />
    {canEdit && <div className="hr-directory__dialog-actions">
      <button type="button" className="hr-button" aria-haspopup="dialog" onClick={() => setEditing(true)}>
        <Pencil size={16} aria-hidden="true" /> Edit employment
      </button>
    </div>}
    {canEdit && editing && <EmploymentEditDialog person={person} onClose={() => setEditing(false)} />}
  </PreviewDialog>;
}

function EmploymentEditDialog({ person, onClose }) {
  return <PreviewDialog title="Edit employment" onClose={onClose} className="nx-preview-dialog hr-directory__dialog">
    <span className="hr-sample">Sample data</span>
    <p className="hr-directory__edit-person">{person.name}</p>
    <PreviewForm>
      <PreviewField label="Job title" value={person.title ?? 'Unavailable'} />
      <PreviewField label="Department" value={person.department ?? 'Unavailable'} />
      <PreviewField label="Reporting manager" value={person.managerName ?? 'Manager not assigned'} />
      <PreviewField label="Reason for change" value="Example: update the reporting structure." />
      <PreviewAction explanation="Employment updates are unavailable in this preview.">Save employment</PreviewAction>
    </PreviewForm>
    <button className="hr-button" type="button" onClick={onClose}>Back to work details</button>
  </PreviewDialog>;
}

export function PeopleDirectory({ state = 'ready' }) {
  const { permissions } = useAuth();
  const [person, setPerson] = useState(null);
  if (!canAccess(directoryRoute, permissions)) return null;

  return <HRPage title="HR People Directory" state={state}
    empty="No employees to display." className="hr-directory">
    <WorkforceSummary />
    <DirectoryRoster onOpen={setPerson} />
    {person && <WorkDetailsDialog person={person} canEdit={canAccess(editCapability, permissions)} onClose={() => setPerson(null)} />}
  </HRPage>;
}
