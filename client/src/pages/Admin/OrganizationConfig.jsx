import { useId, useState } from 'react';
import { Building2, ChevronDown, ChevronRight, GitBranch, Network, Pencil, Plus, Unlink2 } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { organizationRoots, unassignedUnit } from '../../data/workspace/admin.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { AdminPage } from './AdminPage.jsx';
import { useDetailSelection } from './useDetailSelection.js';
import './OrganizationConfig.css';

const organizationRoute = ROUTES.find(({ id }) => id === 'admin/organization');

function UnitButton({ unit, selected, detailsId, isPhone, onSelect }) {
  const Icon = unit.children ? Building2 : unit.parent ? GitBranch : Unlink2;
  const descriptionId = useId();

  return <button type="button" className="admin-org__unit" aria-label={`View details for ${unit.name}`}
    aria-describedby={descriptionId} aria-current={selected ? 'true' : undefined}
    aria-controls={isPhone ? undefined : detailsId} aria-haspopup={isPhone ? 'dialog' : undefined}
    onClick={() => onSelect(unit)}>
    <Icon size={18} aria-hidden="true" />
    <span className="admin-org__unit-label">
      <strong>{unit.name}</strong>
      <span id={descriptionId}>
        {unit.children ? `Root department · ${unit.parent}`
          : unit.parent ? `Child of ${unit.parent}` : <PreviewStatus tone="warning">Parent unassigned</PreviewStatus>}
      </span>
    </span>
    <ChevronRight size={16} aria-hidden="true" />
  </button>;
}

function DepartmentBranch({ department, selected, ...unitProps }) {
  const [expanded, setExpanded] = useState(true);
  const childrenId = useId();

  return <li className="admin-org__branch">
    <div className="admin-org__branch-row">
      <button type="button" className="admin-org__disclosure" aria-label={`Child units of ${department.name}`}
        aria-expanded={expanded} aria-controls={childrenId} onClick={() => setExpanded(value => !value)}>
        {expanded ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
      </button>
      <UnitButton unit={department} selected={selected === department} {...unitProps} />
    </div>
    <ul id={childrenId} className="admin-org__children" role="list" aria-label={`Child units of ${department.name}`} hidden={!expanded}>
      {department.children.map(unit => <li key={unit.id}>
        <UnitButton unit={unit} selected={selected === unit} {...unitProps} />
      </li>)}
    </ul>
  </li>;
}

function DepartmentHierarchy({ onAdd, selected, ...unitProps }) {
  const headingId = useId();

  return <section className="admin-panel admin-org__hierarchy" aria-labelledby={headingId}>
    <div className="admin-org__hierarchy-header">
      <SectionHeading icon={Network} title="Department hierarchy" id={headingId} />
      <button type="button" className="admin-button" aria-haspopup="dialog" onClick={onAdd}>
        <Plus size={17} aria-hidden="true" />Add department
      </button>
    </div>
    {!organizationRoots.length && <PreviewFeedback title="No departments to display." />}
    <ul className="admin-org__departments" role="list" aria-label="Root departments and child units">
      {organizationRoots.map(department => <DepartmentBranch
        key={department.id} department={department} selected={selected} {...unitProps} />)}
    </ul>
    {unassignedUnit && <div className="admin-org__unassigned">
      <UnitButton unit={unassignedUnit} selected={selected === unassignedUnit} {...unitProps} />
    </div>}
  </section>;
}

function UnitDetails({ unit, onEdit }) {
  return <>
    <LabeledRows rows={[
      ['Type', unit.kind],
      ['Parent', unit.parent ?? <PreviewStatus tone="warning">Unassigned</PreviewStatus>],
      ['Identifier', unit.id],
      ...(unit.children ? [['Child units', unit.children.map(child => child.name).join(', ')]] : []),
    ]} />
    <button type="button" className="admin-button admin-org__edit" aria-haspopup="dialog" onClick={() => onEdit(unit)}>
      <Pencil size={16} aria-hidden="true" />{unit.children ? 'Edit department' : 'Edit unit'}
    </button>
  </>;
}

function DepartmentReview({ unit, name, parent, onClose }) {
  return <PreviewDialog title={unit ? 'Review changes' : 'Review new department'} variant="confirmation"
    className="nx-preview-dialog nx-preview-dialog--confirmation admin-org__dialog" onClose={onClose}>
    <LabeledRows rows={[
      ...(unit ? [['Current name', unit.name]] : []),
      [unit ? 'Proposed name' : 'Department name', name],
      ['Parent', parent],
    ]} />
    <p className="admin-org__impact">{unit
      ? 'Renaming would update this entry in the department hierarchy.'
      : `The department would appear directly under ${parent}.`}</p>
    <PreviewForm>
      <PreviewAction explanation="Saving is unavailable in this preview.">
        {unit ? 'Save changes' : 'Create department'}
      </PreviewAction>
      <button type="button" className="admin-button" onClick={onClose}>Back to form</button>
    </PreviewForm>
  </PreviewDialog>;
}

function DepartmentForm({ unit, onClose }) {
  const [reviewing, setReviewing] = useState(false);
  const name = unit?.proposedName ?? unit?.name;
  const parent = unit?.parent;
  const label = unit ? (unit.children ? 'Edit department' : 'Edit unit') : 'Add department';

  return <PreviewDialog title={label} variant="form" className="nx-preview-dialog admin-org__dialog" onClose={onClose}>
    <PreviewForm>
      <PreviewField label={unit ? 'Proposed name' : 'Department name'} value={name} hint="Read-only" />
      <PreviewField label="Parent" value={parent} />
      <div className="admin-org__form-actions">
        <button type="button" className="admin-button" onClick={onClose}>Cancel</button>
        {unit ? <button type="button" className="admin-button admin-org__review" aria-haspopup="dialog" onClick={() => setReviewing(true)}>
          Review changes<ChevronRight size={16} aria-hidden="true" />
        </button> : <PreviewAction explanation="Creating departments is unavailable until the directory is connected.">Create department</PreviewAction>}
      </div>
    </PreviewForm>
    {reviewing && <DepartmentReview unit={unit} name={name} parent={parent} onClose={() => setReviewing(false)} />}
  </PreviewDialog>;
}

export function OrganizationConfig({ state = 'ready' }) {
  const { permissions } = useAuth();
  const { selected, sheet, isPhone, select, closeSheet } = useDetailSelection(organizationRoots[0]);
  const [form, setForm] = useState(null);
  const detailsId = useId();
  const headingId = useId();
  if (!canAccess(organizationRoute, permissions)) return null;

  function openEdit(unit) {
    setForm({ unit });
  }

  return <AdminPage title="Organization Configuration" className="admin-org" state={state}
    empty="There are no department relationships to show.">
    <div className="admin-org__layout">
      <DepartmentHierarchy selected={isPhone ? sheet : selected} detailsId={detailsId} isPhone={isPhone}
        onSelect={select} onAdd={() => setForm({ unit: null })} />
      {!isPhone && <section id={detailsId} className="admin-panel admin-org__details" aria-labelledby={headingId}>
        <SectionHeading icon={Building2} title="Department details" id={headingId} />
        {selected ? <>
          <h3 aria-live="polite">{selected.name}</h3>
          <UnitDetails unit={selected} onEdit={openEdit} />
        </> : <PreviewFeedback title="No department selected." />}
      </section>}
    </div>
    {sheet && <PreviewDialog title={sheet.name} className="nx-preview-dialog admin-org__dialog" onClose={closeSheet}>
      <UnitDetails unit={sheet} onEdit={openEdit} />
    </PreviewDialog>}
    {form && <DepartmentForm unit={form.unit} onClose={() => setForm(null)} />}
  </AdminPage>;
}
