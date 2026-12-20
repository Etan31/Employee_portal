import { useState, useMemo } from "react";
import { DemoBanner, PageHeader, MetricCard, FilterBar, DataTable, DetailPanel, EmptyState } from "../../components/SharedUI.jsx";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import { useAppData } from "../../hooks/appData.hooks.jsx";
import "./HR.css";

// HR-scoped sample data (authorized work fields only; no salary/performance).
const EMPLOYEES = [
  { id: "e1", name: "Ava Reyes", department: "Engineering", manager: "Marcus Chen", status: "Active", start: "2024-03-12", email: "ava.reyes@example.test" },
  { id: "e2", name: "Liam Cruz", department: "Engineering", manager: "Marcus Chen", status: "Active", start: "2023-11-02", email: "liam.cruz@example.test" },
  { id: "e3", name: "Noah Lim", department: "Quality", manager: "Elena Rodriguez", status: "Onboarding", start: "2026-05-01", email: "noah.lim@example.test" },
  { id: "e4", name: "Mia Santos", department: "Design", manager: "Elena Rodriguez", status: "Offboarding", start: "2022-07-19", email: "mia.santos@example.test" },
];

const ATTENDANCE = [
  { id: "a1", employee: "Ava Reyes", date: "2026-05-14", in: "08:55", out: "17:40", hours: 8.75, exception: "None" },
  { id: "a2", employee: "Liam Cruz", date: "2026-05-14", in: "09:40", out: "18:10", hours: 8.5, exception: "Late" },
  { id: "a3", employee: "Noah Lim", date: "2026-05-14", in: "--", out: "--", hours: 0, exception: "Absent" },
];

const LEAVE_TYPES = [
  { id: "lt1", code: "AL", name: "Annual Leave", paid: true, attachment: false },
  { id: "lt2", code: "SL", name: "Sick Leave", paid: true, attachment: true },
  { id: "lt3", code: "UL", name: "Leave without Pay", paid: false, attachment: false },
];

const LEDGER = [
  { id: "l1", employee: "Ava Reyes", type: "Annual Leave", hours: -8, reason: "Approved leave", before: 120, after: 112 },
  { id: "l2", employee: "Liam Cruz", type: "Sick Leave", hours: 8, reason: "Adjustment: medical certificate", before: 40, after: 48 },
];

const HOLIDAYS = [
  { id: "h1", date: "2026-05-25", name: "Company Foundation Day", paid: true, year: 2026 },
  { id: "h2", date: "2026-06-12", name: "Independence Day", paid: true, year: 2026 },
];

const POLICIES = [
  { id: "p1", title: "Code of Conduct", version: "v3", audience: "All staff", effective: "2026-01-01", acknowledged: 42, total: 50 },
  { id: "p2", title: "Remote Work Policy", version: "v2", audience: "Engineering", effective: "2026-03-15", acknowledged: 18, total: 20 },
];

const HR_REQUESTS = [
  { id: "hr1", requester: "Ava Reyes", type: "Onboarding document", status: "Open", date: "2026-05-14" },
  { id: "hr2", requester: "Mia Santos", type: "Offboarding clearance", status: "In progress", date: "2026-05-13" },
];

export function HrPeopleDirectory() {
  const { demoRole, permissions } = useAuth();
  const { demo } = useAppData();
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  let people = EMPLOYEES, departments, managers = [];
  if (demoRole) {
    try {
      people = demo.select('employees', { scope: 'hr' }).map(row => ({ ...row, manager: row.manager_name || 'Not assigned', status: row.employment_status, start: row.hire_date, email: row.work_email }));
      departments = demo.select('departments', { scope: 'hr' });
      managers = demo.select('employees', { scope: 'directory' });
    } catch (failure) {
      return <div role="alert">Demo people could not be loaded: {failure.message}</div>;
    }
  } else departments = [...new Set(people.map(row => row.department))].map(name => ({ id: name, name }));
  const selected = people.find(row => row.id === selectedId);
  const statuses = [...new Set(people.map(row => row.status).filter(Boolean))];
  const filtered = people.filter(row => (!department || (row.department_id || row.department) === department) &&
    (!status || row.status === status) && [row.name, row.job_title, row.email].some(value => (value || '').toLowerCase().includes(query.trim().toLowerCase())));
  const labelStatus = value => value ? value.replaceAll('_', ' ').replace(/^./, letter => letter.toUpperCase()) : 'Not set';
  function beginEdit() {
    setDraft({ job_title: selected.job_title || '', department_id: selected.department_id, manager_id: selected.manager_id || '' });
    setReason(''); setError(''); setNotice('');
  }
  function save(event) {
    event.preventDefault();
    const changes = {};
    if (draft.job_title.trim() !== selected.job_title) changes.job_title = draft.job_title.trim();
    if (draft.department_id !== selected.department_id) changes.department_id = draft.department_id;
    if ((draft.manager_id || null) !== (selected.manager_id || null)) changes.manager_id = draft.manager_id || null;
    if (!Object.keys(changes).length) { setError('Change an employment field before saving.'); return; }
    const result = demo.execute({ type: 'employment.update', payload: { employee_id: selected.id, changes, reason } });
    if (!result.ok) { setError(result.error.message); return; }
    setDraft(null); setError(''); setNotice('Employment details saved for this demo session.');
  }
  return <div>
    <DemoBanner note="Employee rows are sample; live HR employment editing is not available here." />
    <PageHeader title="HR People Directory" subtitle="Employment records within authorized HR scope." />
    <div className="nx-filter-bar"><MetricCard label="Headcount" value={people.length} unit="people" />
      <MetricCard label="Active" value={people.filter(row => row.status?.toLowerCase() === 'active').length} unit="people" /></div>
    <FilterBar>
      <label>Search people <input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Department <select aria-label="Department filter" value={department} onChange={event => setDepartment(event.target.value)}><option value="">All departments</option>{departments.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
      <label>Status <select aria-label="Status filter" value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option>{statuses.map(value => <option key={value} value={value}>{labelStatus(value)}</option>)}</select></label>
    </FilterBar>
    <p role="status">Showing {filtered.length} of {people.length} people</p>
    <DataTable caption="HR people" columns={[{ key: 'name', label: 'Employee' }, { key: 'job_title', label: 'Job title' }, { key: 'department', label: 'Department' }, { key: 'manager', label: 'Manager' }, { key: 'status', label: 'Status', render: labelStatus }, { key: 'start', label: 'Start date' }]} rows={filtered} onRowClick={row => { setSelectedId(row.id); setDraft(null); setError(''); setNotice(''); }} emptyMessage="No people match these filters." />
    <DetailPanel open={Boolean(selected)} title={selected?.name || 'Employee'} onClose={() => { setSelectedId(null); setDraft(null); }}>
      {selected && <><p>Job title: {selected.job_title || 'Not set'}</p><p>Department: {selected.department}</p><p>Manager: {selected.manager}</p><p>Status: {labelStatus(selected.status)}</p><p>Start: {selected.start || 'Not set'}</p><p>Work email: {selected.email}</p>
        {notice && <p role="status">{notice}</p>}
        {demoRole && permissions.includes('employee.update_employment') && !draft && <button type="button" className="nx-btn nx-btn--primary" onClick={beginEdit}>Edit employment</button>}
        {draft && <form onSubmit={save} className="nx-workspace__form"><h3>Edit employment</h3><p>Changes apply to fictional records in this tab.</p>
          {error && <p role="alert">{error}</p>}
          <label>Job title<input required maxLength={100} value={draft.job_title} onChange={event => setDraft({ ...draft, job_title: event.target.value })} /></label>
          <label>Department<select aria-label="Employment department" required value={draft.department_id} onChange={event => setDraft({ ...draft, department_id: event.target.value })}>{departments.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
          <label>Reporting manager<select aria-label="Reporting manager" value={draft.manager_id} onChange={event => setDraft({ ...draft, manager_id: event.target.value })}><option value="">No assigned manager</option>{managers.filter(row => row.id !== selected.id).map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
          <label>Reason<textarea required maxLength={2000} value={reason} onChange={event => setReason(event.target.value)} /></label>
          <div className="nx-filter-bar"><button className="nx-btn nx-btn--primary">Save employment</button><button type="button" className="nx-btn nx-btn--secondary" onClick={() => { setDraft(null); setError(''); }}>Cancel</button></div>
        </form>}
      </>}
    </DetailPanel>
  </div>;
}

export { EmployeeRecords } from './EmployeeRecords.jsx';

export function HrAttendance() {
  const [employee, setEmployee] = useState("All");
  const [date, setDate] = useState("");
  const filtered = useMemo(() => ATTENDANCE.filter((a) => (employee === "All" || a.employee === employee) && (!date || a.date === date)), [employee, date]);

  return (
    <div>
      <DemoBanner mode="WIRE" note="Attendance rows are sample; no team_attendance RPC is called." />
      <PageHeader title="Attendance (HR)" subtitle="Company attendance for authorized HR scope." />
      <FilterBar>
        <select value={employee} onChange={(e) => setEmployee(e.target.value)}>
          <option>All</option>
          {EMPLOYEES.map((e) => <option key={e.id}>{e.name}</option>)}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState title="No attendance records" description="No records for the selected filter." />
      ) : (
        <DataTable
          columns={[
            { key: "employee", label: "Employee" },
            { key: "date", label: "Date" },
            { key: "in", label: "Clock In" },
            { key: "out", label: "Clock Out" },
            { key: "hours", label: "Hours" },
            { key: "exception", label: "Exception" },
          ]}
          rows={filtered}
        />
      )}
    </div>
  );
}

export function EmployeeLifecycle() {
  const [items, setItems] = useState(EMPLOYEES);
  const move = (id, status) => setItems((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));

  const columns = (status) => items.filter((e) => e.status === status);

  return (
    <div>
      <DemoBanner mode="PARTIAL" note="Pipeline cards and status moves are sample; real access changes live in Admin → Accounts." />
      <PageHeader title="Onboarding & Offboarding" subtitle="Pipeline by employment status." />
      <div className="nx-filter-bar">
        {["Onboarding", "Active", "Offboarding"].map((status) => (
          <div key={status} className="nx-card" style={{ flex: 1, minWidth: 220 }}>
            <h3 className="nx-h3">{status}</h3>
            {columns(status).length === 0 ? (
              <EmptyState title={`No ${status.toLowerCase()}`} description="No employees in this stage." />
            ) : (
              columns(status).map((e) => (
                <div key={e.id} className="nx-card" style={{ margin: "8px 0", padding: 8 }}>
                  <p>{e.name}</p>
                  <p className="nx-small">{e.department}</p>
                  <div className="nx-filter-bar">
                    {status !== "Onboarding" && <button className="nx-btn nx-btn--secondary" onClick={() => move(e.id, "Onboarding")}>Move to Onboarding</button>}
                    {status !== "Active" && <button className="nx-btn nx-btn--secondary" onClick={() => move(e.id, "Active")}>Move to Active</button>}
                    {status !== "Offboarding" && <button className="nx-btn nx-btn--secondary" onClick={() => move(e.id, "Offboarding")}>Move to Offboarding</button>}
                  </div>
                </div>
              ))
            )}
          </div>
        ))}
      </div>
      <p className="nx-small">Invite affordance shown only if account.invite is held; disabled otherwise.</p>
    </div>
  );
}

export function LeavePolicies() {
  const [types] = useState(LEAVE_TYPES);
  const [allowNegative, setAllowNegative] = useState(false);
  const [cap, setCap] = useState(120);

  return (
    <div>
      <DemoBanner mode="WIRE" note="Leave types are sample; editor fields are unwired and no save_leave_type/save_leave_policy RPC is called." />
      <PageHeader title="Leave Policies" subtitle="Leave types and policy editor (hours only)." />
      <DataTable
        columns={[
          { key: "code", label: "Code" },
          { key: "name", label: "Name" },
          { key: "paid", label: "Paid" },
          { key: "attachment", label: "Attachment Required" },
        ]}
        rows={types.map((t) => ({ ...t, paid: t.paid ? "Yes" : "No", attachment: t.attachment ? "Yes" : "No" }))}
      />
      <div className="nx-card" style={{ marginTop: 12 }}>
        <h3 className="nx-h3">Policy Editor</h3>
        <div className="nx-filter-bar">
          <label>Effective date <input type="date" /></label>
          <label>Accrual (hrs/month) <input type="number" defaultValue={8} /></label>
          <label>Cap (hrs) <input type="number" value={cap} onChange={(e) => setCap(Number(e.target.value))} /></label>
          <label><input type="checkbox" checked={allowNegative} onChange={(e) => setAllowNegative(e.target.checked)} /> Allow negative balance</label>
        </div>
      </div>
    </div>
  );
}

export function LeaveAdjustments() {
  const [employee, setEmployee] = useState(EMPLOYEES[0].name);
  const [type, setType] = useState(LEAVE_TYPES[0].name);
  const [hours, setHours] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [ledger, setLedger] = useState(LEDGER);

  const submit = (e) => {
    e.preventDefault();
    if (!reason.trim()) { setError("Reason is required."); return; }
    if (!hours) { setError("Signed hours are required."); return; }
    const signed = Number(hours);
    const last = ledger[0];
    const before = last ? last.after : 100;
    setLedger((prev) => [{ id: `la${Date.now()}`, employee, type, hours: signed, reason, before, after: before + signed }, ...prev]);
    setHours("");
    setReason("");
    setError("");
  };

  return (
    <div>
      <DemoBanner mode="WIRE" note="Ledger and adjustments are sample; no adjust_leave_balance RPC is called and the 'before' balance is invented." />
      <PageHeader title="Leave Adjustments" subtitle="Adjust leave balances with mandatory reason (hours)." />
      <form className="nx-card" onSubmit={submit}>
        <div className="nx-filter-bar">
          <select value={employee} onChange={(e) => setEmployee(e.target.value)}>
            {EMPLOYEES.map((emp) => <option key={emp.id}>{emp.name}</option>)}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {LEAVE_TYPES.map((t) => <option key={t.id}>{t.name}</option>)}
          </select>
          <input type="number" placeholder="Signed hours" value={hours} onChange={(e) => setHours(e.target.value)} />
          <input type="text" placeholder="Reason (required)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button type="submit" className="nx-btn nx-btn--primary">Submit Adjustment</button>
        </div>
        {error && <p className="nx-small" style={{ color: "var(--nx-danger)" }}>{error}</p>}
      </form>
      <h3 className="nx-h3">Ledger</h3>
      <DataTable
        columns={[
          { key: "employee", label: "Employee" },
          { key: "type", label: "Type" },
          { key: "hours", label: "Hours" },
          { key: "reason", label: "Reason" },
          { key: "before", label: "Before" },
          { key: "after", label: "After" },
        ]}
        rows={ledger}
      />
    </div>
  );
}

export function HolidayCalendarHr() {
  const [year, setYear] = useState(2026);
  const [showForm, setShowForm] = useState(false);
  const filtered = HOLIDAYS.filter((h) => h.year === year);

  return (
    <div>
      <DemoBanner mode="WIRE" note="Holidays are sample; Add Holiday → Save does nothing and no save_holiday RPC is called." />
      <PageHeader title="Holiday Calendar" subtitle="Manage company holidays." actions={<button className="nx-btn nx-btn--primary" onClick={() => setShowForm((v) => !v)}>Add Holiday</button>} />
      <FilterBar>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
          <option value={2026}>2026</option>
          <option value={2027}>2027</option>
        </select>
      </FilterBar>
      {showForm && (
        <div className="nx-card" style={{ marginBottom: 12 }}>
          <div className="nx-filter-bar">
            <input type="date" />
            <input placeholder="Holiday name" />
            <label><input type="checkbox" defaultChecked /> Paid</label>
            <button className="nx-btn nx-btn--primary">Save</button>
          </div>
        </div>
      )}
      {filtered.length === 0 ? (
        <EmptyState title="No holidays" description="No holidays for the selected year." />
      ) : (
        <DataTable
          columns={[
            { key: "date", label: "Date" },
            { key: "name", label: "Name" },
            { key: "paid", label: "Paid" },
          ]}
          rows={filtered.map((h) => ({ ...h, paid: h.paid ? "Yes" : "No" }))}
        />
      )}
    </div>
  );
}

export function PolicyAdministration() {
  const [items, setItems] = useState(POLICIES);
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Policies and acknowledgment counts are sample; Publish/Archive do not change data or persist." />
      <PageHeader title="Policies & Acknowledgments" subtitle="Publish and track policy acknowledgments." />
      <DataTable
        columns={[
          { key: "title", label: "Title" },
          { key: "version", label: "Version" },
          { key: "audience", label: "Audience" },
          { key: "effective", label: "Effective" },
          { key: "acknowledged", label: "Acknowledged" },
        ]}
        rows={items.map((p) => ({ ...p, acknowledged: `${p.acknowledged}/${p.total}` }))}
      />
      <div className="nx-filter-bar" style={{ marginTop: 12 }}>
        <button className="nx-btn nx-btn--primary" onClick={() => setItems((prev) => prev)}>Publish</button>
        <button className="nx-btn nx-btn--secondary">Archive</button>
      </div>
    </div>
  );
}

export function HrRequests() {
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Request rows are sample; there is no workflow backend and no actions." />
      <PageHeader title="HR Requests" subtitle="Planned — no workflow backend." />
      <p className="nx-small">Planned — no workflow backend.</p>
      <DataTable
        columns={[
          { key: "requester", label: "Requester" },
          { key: "type", label: "Type" },
          { key: "status", label: "Status" },
          { key: "date", label: "Date" },
        ]}
        rows={HR_REQUESTS}
      />
    </div>
  );
}

export function HrReports() {
  const headcountByDept = useMemo(() => {
    const map = {};
    EMPLOYEES.forEach((e) => { map[e.department] = (map[e.department] || 0) + 1; });
    return Object.entries(map).map(([department, count]) => ({ department, count }));
  }, []);

  return (
    <div>
      <DemoBanner mode="PARTIAL" note="Headcount is derived from sample employees; turnover and leave hours are hardcoded." />
      <PageHeader title="HR Reports" subtitle="Headcount, turnover, and leave hours." />
      <div className="nx-filter-bar">
        <MetricCard label="Headcount" value={EMPLOYEES.length} unit="people" />
        <MetricCard label="Turnover" value={4} unit="%" />
        <MetricCard label="Leave Hours" value={128} unit="hrs" />
      </div>
      <h3 className="nx-h3">Headcount by Department</h3>
      <DataTable columns={[{ key: "department", label: "Department" }, { key: "count", label: "Count" }]} rows={headcountByDept} />
    </div>
  );
}