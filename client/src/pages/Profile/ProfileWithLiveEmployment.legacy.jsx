import { useState, useSyncExternalStore } from 'react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { useAppData } from '../../hooks/appData.hooks.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { useModalDialog } from '../../hooks/useModalDialog.js';
import { staffRpc } from '../../api/staff.api.js';
import { demoSessionSnapshot, subscribeDemoSession } from '../../data/demoStore.js';
import { selectDemo } from '../../data/demoSelectors.js';
import './Profile.legacy.css';
import '../Workspace/Workspace.css';

const editableFields = [
  ['phone', 'Phone', 'tel'], ['address', 'Address', 'text'],
  ['pronouns', 'Pronouns', 'text'], ['date_of_birth', 'Date of birth', 'date'],
  ['emergency_relationship', 'Relationship', 'text'], ['emergency_phone', 'Emergency phone', 'tel'],
];

function Details({ values }) {
  return <dl className="ph-data-grid">{Object.entries(values).map(([label, value]) =>
    <div className="ph-data-item" key={label}><dt>{label}</dt><dd>{value || 'Not set'}</dd></div>)}</dl>;
}

function Employment({ staff }) {
  return <section className="ph-section"><div className="ph-section-heading"><div><h2>Employment details</h2><p>Contact HR to update your employment information.</p></div></div>
    {staff ? <Details values={{ 'Job title': staff.job_title, Department: staff.department, 'Reporting manager': staff.manager_name,
      'Work email': staff.work_email, 'Staff number': staff.employee_no, Company: staff.company,
      'Start date': staff.hire_date, 'Company timezone': staff.timezone }} /> : <p>Employment details are not available.</p>}
  </section>;
}

function LiveEmployment() {
  const { data, loading, error } = useAsyncData(() => staffRpc('my_staff_record'));
  if (loading) return <p role="status">Loading employment details…</p>;
  if (error) return <p role="alert">Employment details could not be loaded. Refresh to retry.</p>;
  return <Employment staff={data} />;
}

function EditDialog({ record, demo, onClose, onSaved }) {
  const ref = useModalDialog(true);
  const [draft, setDraft] = useState(() => Object.fromEntries(editableFields.map(([key]) => [key, record[key] || ''])));
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  function save(event) {
    event.preventDefault();
    const result = demo.execute({ type: 'private.update', payload: { changes: draft } });
    if (!result.ok) { setErrors(result.error.fieldErrors); setMessage(result.error.message); return; }
    onSaved();
  }
  const field = ([key, label, type]) => <label key={key} className={key === 'address' ? 'ph-field ph-field--wide' : 'ph-field'} htmlFor={`ph-${key}`}>
    <span>{label}</span><input id={`ph-${key}`} type={type} maxLength={type === 'date' ? undefined : 500} value={draft[key]}
      aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `ph-${key}-error` : undefined}
      onChange={event => setDraft(previous => ({ ...previous, [key]: event.target.value }))} />
    {errors[key] && <span className="ph-field-error" id={`ph-${key}-error`}>{errors[key]}</span>}
  </label>;
  return <dialog ref={ref} className="ph-dialog" aria-labelledby="ph-dialog-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <form onSubmit={save} noValidate>
      <header className="ph-dialog-header"><div><h2 id="ph-dialog-title">Edit personal details</h2><p>Update your contact and personal information.</p></div><span className="ph-dialog-mode">Demo only</span></header>
      <div className="ph-dialog-content">
        <p className="ph-dialog-note">Changes stay in this tab. Names and email addresses are read-only; contact HR to update them.</p>
        {message && <p className="ph-form-error" role="alert">{message}</p>}
        <fieldset><legend>Personal details</legend><div className="ph-form-grid">{editableFields.slice(0, 4).map(field)}</div></fieldset>
        <fieldset><legend>Emergency contact</legend><p className="ph-contact-name">Contact name <strong>{record.emergency_name || 'Not set'}</strong></p><div className="ph-form-grid">{editableFields.slice(4).map(field)}</div></fieldset>
      </div>
      <footer className="ph-dialog-actions"><button type="button" className="nx-workspace__button" onClick={onClose}>Cancel</button><button className="nx-workspace__button nx-workspace__button--primary">Save changes</button></footer>
    </form>
  </dialog>;
}

function DemoContent({ demo, persona, editing, setEditing }) {
  const snapshot = useSyncExternalStore(subscribeDemoSession, demoSessionSnapshot, demoSessionSnapshot);
  const session = JSON.parse(snapshot);
  const staff = selectDemo(session, persona, 'employees')[0];
  const record = selectDemo(session, persona, 'employee_private')[0];
  const [message, setMessage] = useState('');
  if (!staff || !record) return <p role="alert">Your fictional profile could not be found. Reset the demo or choose another persona.</p>;
  return <>
    {message && <p className="ph-success" role="status">{message}</p>}
    <Employment staff={staff} />
    <section className="ph-section"><div className="ph-section-heading"><div><h2>Personal details</h2><p>Demo only · Visible to you and authorized demo HR.</p></div></div>
      <Details values={{ 'Preferred name': record.preferred_name, Pronouns: record.pronouns, 'Date of birth': record.date_of_birth,
        'Personal email': record.personal_email, Phone: record.phone, Address: record.address }} />
    </section>
    <section className="ph-section"><div className="ph-section-heading"><div><h2>Emergency contact</h2><p>Demo only · Fictional contact information.</p></div></div>
      <Details values={{ Name: record.emergency_name, Relationship: record.emergency_relationship, Phone: record.emergency_phone }} />
    </section>
    {editing && <EditDialog record={record} demo={demo} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); setMessage('Demo personal details saved for this tab session.'); }} />}
  </>;
}

export function Profile() {
  const { user, profile, roles, demoRole, demoResetRevision } = useAuth();
  const { demo } = useAppData();
  const [editing, setEditing] = useState(false);
  return <section className="ph-page nx-workspace">
    <header className="ph-header"><div className="ph-identity"><div className="ph-avatar" aria-hidden="true">{`${profile?.first_name?.[0] || ''}${profile?.last_name?.[0] || ''}` || 'N'}</div>
      <div className="ph-identity-copy"><h1>{`${profile?.first_name || ''} ${profile?.last_name || ''}`.trim() || user.email}</h1><p>Sign-in email: {user.email}</p></div></div>
      <div className="ph-header-action"><button type="button" className="nx-workspace__button nx-workspace__button--primary" disabled={!demoRole} onClick={() => setEditing(true)}>Edit profile</button>
        {!demoRole && <p>Personal detail editing is not available yet. Contact HR for changes.</p>}</div>
    </header>
    <div className="ph-content">{demoRole ? <DemoContent key={`${demoRole}-${demoResetRevision}`} demo={demo} persona={demoRole} editing={editing} setEditing={setEditing} /> : <LiveEmployment />}
      <section className="ph-section"><div className="ph-section-heading"><div><h2>Portal roles</h2></div></div><p>{roles.map(role => role.name).join(', ') || 'No assigned role'}</p></section>
    </div>
  </section>;
}
