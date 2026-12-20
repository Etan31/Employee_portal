import { useRef, useState } from 'react';
import { DataTable, DemoBanner, DetailPanel, PageHeader } from '../../components/SharedUI.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import { useAppData } from '../../hooks/appData.hooks.jsx';

const initialDraft = person => ({ job_title: person.job_title, department_id: person.department_id, manager_id: person.manager_id || '', reason: '' });

export function DemoTeamOverview() {
  const { demo } = useAppData();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const errorRef = useRef(null);
  let team, directory, departments, history;
  try {
    team = demo.select('employees', { scope: 'team' });
    directory = demo.select('employees', { scope: 'directory' });
    departments = demo.select('departments');
    history = demo.select('change_history', { scope: 'team' }).filter(row => row.entity_type === 'employees');
  } catch (failure) {
    return <><DemoBanner /><PageHeader title="Team Overview" /><p role="alert">Demo team could not be loaded: {failure.message}</p></>;
  }
  const selected = team.find(person => person.id === selectedId);
  const filtered = team.filter(person => [person.name, person.job_title, person.department].some(value => value.toLowerCase().includes(query.trim().toLowerCase())));
  const departmentCount = new Set(team.map(person => person.department_id)).size;
  const changed = selected && draft && (draft.job_title !== selected.job_title || draft.department_id !== selected.department_id || draft.manager_id !== (selected.manager_id || '') || draft.reason !== '');
  const close = () => {
    if (changed && !window.confirm('Discard the unsaved demo changes?')) return;
    setSelectedId(null); setDraft(null); setError('');
  };
  const open = person => { setSelectedId(person.id); setDraft(initialDraft(person)); setError(''); setNotice(''); };
  const update = event => setDraft({ ...draft, [event.target.name]: event.target.value });
  const submit = event => {
    event.preventDefault();
    const changes = {};
    if (draft.job_title.trim() !== selected.job_title) changes.job_title = draft.job_title;
    if (draft.department_id !== selected.department_id) changes.department_id = draft.department_id;
    if (draft.manager_id !== (selected.manager_id || '')) changes.manager_id = draft.manager_id || null;
    let message = '';
    if (!draft.job_title.trim() || draft.job_title.length > 100) message = 'Enter a job title of 1–100 characters.';
    else if (!draft.reason.trim() || draft.reason.length > 2000) message = 'Enter a reason of 1–2000 characters.';
    else if (!Object.keys(changes).length) message = 'Change at least one employment field before saving.';
    else if ('manager_id' in changes && changes.manager_id) {
      let manager = changes.manager_id;
      const visited = new Set();
      while (manager && !visited.has(manager)) {
        if (manager === selected.id) { message = 'Choose a reporting line that does not make this employee their own manager or create a cycle.'; break; }
        visited.add(manager);
        manager = directory.find(person => person.id === manager)?.manager_id;
      }
    }
    if (!message) {
      const result = demo.execute({ type: 'employment.update', payload: { employee_id: selected.id, changes, reason: draft.reason } });
      if (!result.ok) message = result.error.message;
      else {
        const moved = 'manager_id' in changes && changes.manager_id !== selected.manager_id;
        setNotice(moved ? `Demo changes saved for ${selected.name}. This person is no longer your direct report; the change and reason are recorded in demo history.` : `Demo changes saved for ${selected.name}. See change history in their details.`);
        setSelectedId(null); setDraft(null); setError(''); return;
      }
    }
    setError(message);
    requestAnimationFrame(() => errorRef.current?.focus());
  };
  const nameFor = id => directory.find(person => person.id === id)?.name || (id ? 'Unknown manager' : 'No manager');
  const departmentFor = id => departments.find(department => department.id === id)?.name || 'Unknown department';
  const changesFor = entry => [
    entry.before?.job_title !== entry.after.job_title && `Job title: ${entry.before?.job_title} → ${entry.after.job_title}`,
    entry.before?.department_id !== entry.after.department_id && `Department: ${departmentFor(entry.before?.department_id)} → ${departmentFor(entry.after.department_id)}`,
    entry.before?.manager_id !== entry.after.manager_id && `Reporting line: ${nameFor(entry.before?.manager_id)} → ${nameFor(entry.after.manager_id)}`,
  ].filter(Boolean);
  const selectedHistory = history.filter(entry => entry.entity_id === selectedId).slice().reverse();
  return <div className="mgr-overview">
    <DemoBanner />
    <PageHeader title="Team Overview" subtitle="Your direct reports, their roles, and reporting details in one place." />
    {notice && <p className="mgr-team-notice" role="status">{notice}</p>}
    <section className="mgr-overview__summary" aria-label="Team summary">
      <div><span className="mgr-overview__summary-label">Direct reports</span><strong>{team.length}</strong><span>People in your reporting scope</span></div>
      <div><span className="mgr-overview__summary-label">Departments</span><strong>{departmentCount}</strong><span>Represented on your team</span></div>
    </section>
    <section className="mgr-overview__roster" aria-labelledby="mgr-roster-title">
    <div className="mgr-overview__roster-heading"><div><h2 id="mgr-roster-title">Direct reports</h2><p>Open a person’s details to review or update their employment information.</p></div><span className="mgr-overview__count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'person' : 'people'} shown</span></div>
    <div className="mgr-overview__filters"><label className="mgr-overview__search"><span>Search direct reports</span><span className="mgr-overview__search-input"><Icon name="search" size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, job title, or department" /></span></label>{query && <button type="button" className="mgr-overview__clear" onClick={() => setQuery('')}>Clear search</button>}</div>
    <DataTable caption="Fictional direct reports" columns={[
      { key: 'name', label: 'Employee', render: (value, person) => <div className="mgr-overview__person"><span className="mgr-overview__initials" aria-hidden="true">{`${person.first_name?.[0] || ''}${person.last_name?.[0] || ''}`}</span><span><strong>{value}</strong><small>{person.work_email}</small></span></div> }, { key: 'job_title', label: 'Job title' },
      { key: 'department', label: 'Department' }, { key: 'manager_name', label: 'Reports to' },
    ]} rows={filtered} onRowClick={open} emptyMessage={team.length ? 'No direct reports match your search.' : 'You have no fictional direct reports.'} />
    </section>
    <DetailPanel open={Boolean(selected && draft)} title={selected?.name || 'Employee'} subtitle={selected ? `${selected.job_title} · ${selected.department}` : ''} onClose={close}>
      {selected && draft && <>
        <dl className="mgr-team-summary"><div><dt>Employee ID</dt><dd>{selected.id}</dd></div><div><dt>Work email</dt><dd>{selected.work_email}</dd></div><div><dt>Current manager</dt><dd>{selected.manager_name || 'Not assigned'}</dd></div></dl>
        <form className="mgr-team-form" onSubmit={submit} noValidate>
          <h3>Update employment details</h3>
          <p>Changes apply immediately in this demo. Reassigning a report removes them from your team.</p>
          {error && <p className="mgr-team-error" role="alert" tabIndex={-1} ref={errorRef}>{error}</p>}
          <label className="nx-form-field"><span className="nx-form-field__label">Job title</span><input className="nx-form-field__input" name="job_title" maxLength={100} value={draft.job_title} onChange={update} /></label>
          <label className="nx-form-field"><span className="nx-form-field__label">Department</span><select className="nx-form-field__input" name="department_id" value={draft.department_id} onChange={update}>{departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label>
          <label className="nx-form-field"><span className="nx-form-field__label">Reports to</span><select className="nx-form-field__input" name="manager_id" value={draft.manager_id} onChange={update}><option value="">No manager (fallback approver)</option>{directory.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
          <label className="nx-form-field"><span className="nx-form-field__label">Reason for change</span><textarea className="nx-form-field__input" name="reason" maxLength={2000} value={draft.reason} onChange={update} /></label>
          <button className="nx-btn nx-btn--primary" type="submit">Save demo changes</button>
        </form>
        <section className="mgr-team-history" aria-label="Employment change history"><div className="mgr-team-history__heading"><h3>Employment change history</h3><span>{selectedHistory.length} {selectedHistory.length === 1 ? 'change' : 'changes'}</span></div>
          {selectedHistory.length === 0 ? <p>No demo employment changes yet.</p> : <ol>{selectedHistory.map(entry => <li key={entry.id}><p className="mgr-team-history__meta">{new Date(entry.created_at).toLocaleString()} · {nameFor(entry.actor_id)}</p><ul>{changesFor(entry).map(change => <li key={change}>{change}</li>)}</ul><p>Reason: {entry.reason}</p></li>)}</ol>}
        </section>
      </>}
    </DetailPanel>
  </div>;
}
