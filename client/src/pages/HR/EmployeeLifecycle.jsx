import { useId, useState } from 'react';
import { Building2, ChevronRight, LogOut, UserPlus, UsersRound } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewOptions,
  PreviewStatus, PreviewTabs, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { departmentOptions, lifecycleGroups, managerOptions } from '../../data/workspace/hr.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { HRPage } from './HRPage.jsx';
import './EmployeeLifecycle.css';

const lifecycleRoute = ROUTES.find(({ id }) => id === 'hr/lifecycle');
const groupsByStage = lifecycleGroups.length ? lifecycleGroups : [
  { id: 'preboarding', label: 'Preboarding', people: [] },
  { id: 'onboarding', label: 'Onboarding', people: [] },
  { id: 'offboarding', label: 'Offboarding', people: [] },
];
const stageTabs = [
  { id: 'all', label: 'All stages' },
  ...groupsByStage.map(({ id, label }) => ({ id, label })),
];

function StaffCard({ person, onOpen }) {
  const contextId = useId();
  return <li>
    <button type="button" className="hr-lifecycle__staff" aria-haspopup="dialog"
      aria-label={`View lifecycle record for ${person.name}`} aria-describedby={contextId} onClick={onOpen}>
      <span className="hr-lifecycle__staff-heading">
        <span className="hr-lifecycle__avatar" aria-hidden="true">{person.initials}</span>
        <span className="hr-lifecycle__staff-name">{person.name}</span>
        <ChevronRight size={16} aria-hidden="true" />
      </span>
      <span className="hr-lifecycle__staff-context" id={contextId}>
        <span className="hr-lifecycle__staff-role">{person.title}</span>
        <span className="hr-lifecycle__milestone">{person.milestoneLabel} · {person.milestoneDate}</span>
        <PreviewStatus tone={person.tone}>{person.status}</PreviewStatus>
      </span>
    </button>
  </li>;
}

function StaffBoard({ onAdd, onOpen }) {
  const headingId = useId();
  const [stage, setStage] = useState('all');
  const groups = stage === 'all' ? groupsByStage : groupsByStage.filter(group => group.id === stage);

  return <section className="hr-panel hr-lifecycle__board" aria-labelledby={headingId}>
    <div className="hr-lifecycle__section-top">
      <SectionHeading id={headingId} icon={UsersRound} title="Lifecycle cases" />
      <button className="hr-button hr-lifecycle__add" type="button" aria-haspopup="dialog" onClick={onAdd}>
        <UserPlus size={17} aria-hidden="true" /> Add staff member
      </button>
    </div>
    <div role="group" aria-label="Lifecycle stage">
      <PreviewTabs tabs={stageTabs} selected={stage} onSelect={setStage} />
    </div>
    <div className={`hr-lifecycle__groups${stage === 'all' ? '' : ' hr-lifecycle__groups--single'}`}>
      {groups.map(group => <StageGroup key={group.id} group={group} onOpen={onOpen} />)}
    </div>
  </section>;
}

function StageGroup({ group, onOpen }) {
  const headingId = useId();
  return <section className="hr-lifecycle__group" aria-labelledby={headingId}>
    <h3 id={headingId}>{group.label}{group.count != null && <span>{group.count}<span className="nx-sr-only"> cases</span></span>}</h3>
    {group.people.length ? <ul>
      {group.people.map(person => <StaffCard key={person.id} person={person}
        onOpen={() => onOpen({ person, stage: group.label })} />)}
    </ul> : <PreviewFeedback title="No cases in this stage." />}
  </section>;
}

function LifecycleDialog({ title, onClose, variant, children }) {
  return <PreviewDialog title={title} onClose={onClose} variant={variant}>
    {children}
  </PreviewDialog>;
}

function CancelButton({ onClose }) {
  return <button type="button" className="hr-button" onClick={onClose}>Cancel</button>;
}

function StaffForm({ person, onClose }) {
  return <LifecycleDialog title={person ? 'Edit staff record' : 'Add staff member'} variant="form" onClose={onClose}>
    <PreviewForm>
      <fieldset className="hr-lifecycle__fields">
        <legend>Employment details</legend>
        <div className="hr-lifecycle__field-grid">
          <PreviewField label="Staff number" value={person?.employeeNumber} />
          <PreviewField label="Full name" value={person?.name} />
          <PreviewField label="Job title" value={person?.title} />
          <PreviewField label="Start date" value={person?.startDateLabel} />
        </div>
        <PreviewField label="Work email" value={person?.email} />
      </fieldset>
      <fieldset className="hr-lifecycle__fields">
        <legend>Reporting line</legend>
        <PreviewOptions label={person?.department ? `Department · ${person.department}` : 'Department'} options={departmentOptions} />
        <PreviewOptions label={person?.managerName ? `Reporting manager · ${person.managerName}` : 'Reporting manager'} options={managerOptions} />
      </fieldset>
      <PreviewField label="Reason for change" value={person?.reason} />
      <PreviewAction explanation="Saving staff records is unavailable in this preview.">Save staff record</PreviewAction>
      <CancelButton onClose={onClose} />
    </PreviewForm>
  </LifecycleDialog>;
}

function DepartmentDialog({ onClose }) {
  return <LifecycleDialog title="Departments" onClose={onClose}>
    {!departmentOptions.length && <PreviewFeedback title="No departments to display." />}
    <ul className="hr-lifecycle__department-list">
      {departmentOptions.map(department => <li key={department}>{department}</li>)}
    </ul>
    <PreviewAction explanation="Adding departments is unavailable in this preview.">Create department</PreviewAction>
  </LifecycleDialog>;
}

function ConfirmationDialog({ kind, person, onClose }) {
  const request = kind === 'request';
  return <LifecycleDialog title={request ? 'Confirm account request' : 'Confirm planned exit'}
    variant="confirmation" onClose={onClose}>
    <p className="hr-lifecycle__dialog-note">{request
      ? 'A system administrator reviews the provisioning request and handles invitation delivery.'
      : 'Completing the exit would end employment eligibility and revoke account access.'}</p>
    <PreviewForm>
      <LabeledRows rows={[
        ['Staff member', person.name],
        [request ? 'Planned start' : 'Planned exit', request ? person.startDateLabel : person.exit.date],
      ]} />
      <PreviewField label="Reason" value={request ? person.provisioning.reason : person.exit.reason} />
      <PreviewAction explanation={request
        ? 'Requesting an account is unavailable in this preview.'
        : 'Completing an exit is unavailable in this preview.'}>
        {request ? 'Request account' : 'Confirm exit'}
      </PreviewAction>
      <CancelButton onClose={onClose} />
    </PreviewForm>
  </LifecycleDialog>;
}

function StaffRecord({ person, stage, onClose }) {
  const [detail, setDetail] = useState(null);
  const canRequest = person.provisioning.eligible;
  const closeDetail = () => setDetail(null);

  return <LifecycleDialog title={person.name} onClose={onClose}>
    <h3 className="hr-lifecycle__dialog-heading">Work record</h3>
    <LabeledRows rows={[
      ['Staff number', person.employeeNumber],
      ['Job title', person.title],
      ['Department', person.department],
      ['Reporting manager', person.managerName ?? 'No assigned manager'],
      ['Start date', person.startDateLabel],
      ['Employment status', person.employmentStatus],
    ]} />
    <h3 className="hr-lifecycle__dialog-heading">Lifecycle</h3>
    <LabeledRows rows={[
      ['Stage', stage],
      [person.milestoneLabel, person.exit?.date ?? person.startDateLabel],
      ['Account provisioning', person.provisioning.label],
    ]} />
    <div className="hr-lifecycle__record-actions">
      <button type="button" className="hr-button" aria-haspopup="dialog" onClick={() => setDetail('edit')}>Edit staff record</button>
      {canRequest && <button type="button" className="hr-button" aria-haspopup="dialog" onClick={() => setDetail('request')}>
        <UserPlus size={16} aria-hidden="true" /> Request account
      </button>}
      {person.exit && <button type="button" className="hr-button" aria-haspopup="dialog" onClick={() => setDetail('exit')}>
        <LogOut size={16} aria-hidden="true" /> Review exit
      </button>}
    </div>
    {detail === 'edit' && <StaffForm person={person} onClose={closeDetail} />}
    {((detail === 'request' && canRequest) || (detail === 'exit' && person.exit)) &&
      <ConfirmationDialog kind={detail} person={person} onClose={closeDetail} />}
  </LifecycleDialog>;
}

export function EmployeeLifecycle({ state = 'ready' }) {
  const { permissions } = useAuth();
  const departmentsId = useId();
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  if (!canAccess(lifecycleRoute, permissions)) return null;

  return <HRPage title="Employee Lifecycle" state={state}
    empty="No lifecycle cases to display." className="hr-lifecycle">
    <StaffBoard onAdd={() => setDialog({ kind: 'add' })}
      onOpen={record => setDialog({ kind: 'record', ...record })} />
    <section className="hr-panel hr-lifecycle__section-top" aria-labelledby={departmentsId}>
      <SectionHeading id={departmentsId} icon={Building2} title="Departments" />
      <button type="button" className="hr-button" aria-haspopup="dialog" onClick={() => setDialog({ kind: 'departments' })}>
        View departments <ChevronRight size={16} aria-hidden="true" />
      </button>
    </section>
    {dialog?.kind === 'add' && <StaffForm onClose={close} />}
    {dialog?.kind === 'departments' && <DepartmentDialog onClose={close} />}
    {dialog?.kind === 'record' && <StaffRecord person={dialog.person} stage={dialog.stage} onClose={close} />}
  </HRPage>;
}
