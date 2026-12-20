import { useState } from 'react';
import { DataTable, DemoBanner, EmptyState, PageHeader } from '../../components/SharedUI.jsx';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { useAppData } from '../../hooks/appData.hooks.jsx';
import './HR.css';

const tabs = ['Identity', 'Employment', 'Leave', 'Documents', 'History'];
const label = value => value ? value.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase()) : 'Not set';
const fields = {
  employees: { job_title: 'Job title', department_id: 'Department', manager_id: 'Reporting manager' },
  employee_private: { preferred_name: 'Preferred name', pronouns: 'Pronouns', date_of_birth: 'Date of birth', personal_email: 'Personal email', phone: 'Phone', address: 'Address', emergency_name: 'Emergency contact', emergency_relationship: 'Relationship', emergency_phone: 'Emergency phone' },
  leave_requests: { leave_type_id: 'Leave type', start_date: 'Start date', end_date: 'End date', hours: 'Hours', status: 'Status', approver_id: 'Approver', approval_route: 'Approval route', reason: 'Request reason', message: 'Message', decision_reason: 'Decision reason' },
  leave_entries: { leave_type_id: 'Leave type', hours: 'Hours', kind: 'Entry type', reason: 'Reason' },
};

function Details({ values }) {
  return <dl className="hr-record-details">{Object.entries(values).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value || 'Not set'}</dd></div>)}</dl>;
}

export function EmployeeRecords() {
  const { demoRole } = useAuth();
  const { demo } = useAppData();
  const [tab, setTab] = useState('Identity');
  const [selectedId, setSelectedId] = useState('');
  if (!demoRole) return <div><DemoBanner note="Employee records are available in demo mode only; live private records are not connected." /><PageHeader title="Employee Records" subtitle="Per-employee records" /><EmptyState title="Employee records unavailable" description="Select a demo role to view fictional records." /></div>;

  let people, privateRows, balances, requests, history, types, directory, departments;
  try {
    const scope = { scope: 'hr' };
    people = demo.select('employees', scope);
    privateRows = demo.select('employee_private', scope);
    balances = demo.select('leave_balances', scope);
    requests = demo.select('leave_requests', scope);
    history = demo.select('change_history', scope);
    types = demo.select('leave_types');
    directory = demo.select('employees', { scope: 'directory' });
    departments = demo.select('departments', scope);
  } catch (error) {
    return <div><DemoBanner /><PageHeader title="Employee Records" /><p role="alert">Demo records could not be loaded: {error.message}</p></div>;
  }
  const selected = people.find(person => person.id === selectedId) || people[0];
  const record = privateRows.find(row => row.employee_id === selected?.id);
  const nameFor = id => directory.find(person => person.id === id)?.name || (id ? 'Unknown employee' : 'Not assigned');
  const typeFor = id => types.find(type => type.id === id)?.name || 'Unknown leave type';
  const display = (key, value) => {
    if (value === null || value === undefined || value === '') return 'Not set';
    if (key === 'department_id') return departments.find(department => department.id === value)?.name || 'Unknown department';
    if (key === 'manager_id' || key === 'approver_id') return nameFor(value);
    if (key === 'leave_type_id') return typeFor(value);
    return String(value);
  };
  const selectedHistory = history.filter(entry => fields[entry.entity_type] && (entry.entity_type === 'employees' ? entry.entity_id === selected?.id : entry.after?.employee_id === selected?.id)).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const changes = entry => Object.entries(fields[entry.entity_type]).filter(([key]) => entry.before?.[key] !== entry.after?.[key] && (entry.before?.[key] != null || entry.after?.[key] != null)).map(([key, title]) => `${title}: ${display(key, entry.before?.[key])} → ${display(key, entry.after?.[key])}`);
  const selectedRequests = requests.filter(row => row.employee_id === selected?.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
  return <div className="hr-records">
    <DemoBanner /><PageHeader title="Employee Records" subtitle="Review fictional employee details and shared demo activity." />
    {!selected ? <EmptyState title="No employees in your HR scope" description="There are no fictional employee records available to this demo role." /> : <>
      <label className="hr-record-select">Employee<select aria-label="Employee" value={selected.id} onChange={event => setSelectedId(event.target.value)}>{people.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
      <div className="hr-record-tabs" aria-label="Employee record sections">{tabs.map(name => <button type="button" key={name} className={`nx-btn ${tab === name ? 'nx-btn--primary' : 'nx-btn--secondary'}`} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}</div>
      <section className="nx-card hr-record-section" aria-labelledby="hr-record-heading">
        <h2 id="hr-record-heading">{tab}</h2>
        {tab === 'Identity' && <><p>Personal and emergency contact details are visible to authorized demo HR.</p><Details values={{ Name: selected.name, 'Work email': selected.work_email, 'Preferred name': record?.preferred_name, Pronouns: record?.pronouns, 'Date of birth': record?.date_of_birth, 'Personal email': record?.personal_email, Phone: record?.phone, Address: record?.address, 'Emergency contact': record?.emergency_name, Relationship: record?.emergency_relationship, 'Emergency phone': record?.emergency_phone }} /></>}
        {tab === 'Employment' && <Details values={{ 'Job title': selected.job_title, Department: selected.department, 'Reporting manager': selected.manager_name, Status: label(selected.employment_status), 'Start date': selected.hire_date, 'Work email': selected.work_email }} />}
        {tab === 'Leave' && <><h3>Balances</h3><Details values={Object.fromEntries(balances.filter(row => row.employee_id === selected.id).map(row => [typeFor(row.leave_type_id), `${row.hours} hours`]))} /><h3>Leave requests</h3><DataTable caption="Leave requests" rows={selectedRequests} emptyMessage="No demo leave requests for this employee." columns={[{ key: 'leave_type_id', label: 'Type', render: typeFor }, { key: 'start_date', label: 'Start' }, { key: 'end_date', label: 'End' }, { key: 'hours', label: 'Hours' }, { key: 'status', label: 'Status', render: label }]} /></>}
        {tab === 'Documents' && <EmptyState title="Document storage unavailable" description="This demo does not store or upload employee documents." />}
        {tab === 'History' && <><p>Changes are fictional and kept for this tab session; this is not a production audit log.</p>{selectedHistory.length ? <ol className="hr-record-history">{selectedHistory.map(entry => <li key={entry.id}><strong>{label(entry.action.replace('.', ' '))}</strong><p>{new Date(entry.created_at).toLocaleString()} · {nameFor(entry.actor_id)}</p>{changes(entry).length > 0 && <ul>{changes(entry).map(change => <li key={change}>{change}</li>)}</ul>}<p>Reason: {entry.reason || 'Not set'}</p></li>)}</ol> : <p>No demo changes for this employee yet.</p>}</>}
      </section>
    </>}
  </div>;
}

