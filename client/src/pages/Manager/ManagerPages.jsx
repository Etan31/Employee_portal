import { useState, useMemo } from "react";
import { DemoBanner, PageHeader, MetricCard, FilterBar, DataTable, DetailPanel, EmptyState } from "../../components/SharedUI.jsx";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import { DemoTeamOverview } from "./DemoTeamOverview.jsx";
import "./Manager.css";

// Team-scoped sample data (direct reports only).
const TEAM = [
  { id: "t1", name: "Ava Reyes", position: "Frontend Engineer", attendance: "Present", leave: "None", taskLoad: 3 },
  { id: "t2", name: "Liam Cruz", position: "Backend Engineer", attendance: "Late", leave: "None", taskLoad: 5 },
  { id: "t3", name: "Noah Lim", position: "QA Analyst", attendance: "On leave", leave: "Annual Leave", taskLoad: 2 },
  { id: "t4", name: "Mia Santos", position: "Product Designer", attendance: "Present", leave: "None", taskLoad: 4 },
];

const INITIAL_APPROVALS = [
  { id: "la1", employee: "Ava Reyes", type: "Annual Leave", from: "2026-05-20", to: "2026-05-22", hours: 16, reason: "Family trip", status: "pending" },
  { id: "la2", employee: "Liam Cruz", type: "Sick Leave", from: "2026-05-10", to: "2026-05-10", hours: 8, reason: "Medical", status: "pending" },
];

const INITIAL_EXCEPTIONS = [
  { id: "ae1", employee: "Liam Cruz", date: "2026-05-14", type: "Missing punch", detail: "No clock-out recorded", status: "pending" },
  { id: "ae2", employee: "Mia Santos", date: "2026-05-13", type: "Late arrival", detail: "Clocked in 45 minutes late", status: "pending" },
];

const INITIAL_CORRECTIONS = [
  { id: "mc1", employee: "Noah Lim", date: "2026-05-12", punch: "Clock in", requestedTime: "09:15", reason: "Forgot to punch", status: "pending" },
];

const INITIAL_TEAM_TASKS = [
  { id: "tt1", title: "Ship dashboard redesign", assignee: "Ava Reyes", priority: "HIGH", due: "2026-05-18", status: "IN_PROGRESS" },
  { id: "tt2", title: "Fix API pagination", assignee: "Liam Cruz", priority: "MEDIUM", due: "2026-05-20", status: "OPEN" },
  { id: "tt3", title: "Write test plan", assignee: "Noah Lim", priority: "LOW", due: "2026-05-22", status: "OPEN" },
];

const TEAM_LEAVE_EVENTS = [
  { id: "te1", employee: "Ava Reyes", type: "Annual Leave", from: "2026-05-20", to: "2026-05-22" },
  { id: "te2", employee: "Noah Lim", type: "Annual Leave", from: "2026-05-12", to: "2026-05-12" },
];

export function TeamOverview() {
  const { demoRole, demoResetRevision } = useAuth();
  return demoRole ? <DemoTeamOverview key={`${demoRole}-${demoResetRevision}`} /> : <LiveTeamOverview />;
}

function LiveTeamOverview() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const filtered = useMemo(() => TEAM.filter((m) => m.name.toLowerCase().includes(query.toLowerCase())), [query]);
  const present = TEAM.filter((m) => m.attendance === "Present").length;
  const onLeave = TEAM.filter((m) => m.attendance === "On leave").length;
  const exceptions = TEAM.filter((m) => m.attendance === "Late").length;

  return (
    <div className="mgr-overview mgr-overview--live">
      <DemoBanner mode="WIRE" note="Roster and daily status are sample; no team_attendance RPC is called." />
      <PageHeader title="Team Overview" subtitle="Direct-report roster and daily status." />
      <div className="mgr-overview__live-metrics">
        <MetricCard label="Present" value={present} unit="people" />
        <MetricCard label="On Leave" value={onLeave} unit="people" />
        <MetricCard label="Exceptions" value={exceptions} unit="today" />
      </div>
      <section className="mgr-overview__roster" aria-labelledby="mgr-live-roster-title">
      <div className="mgr-overview__roster-heading"><div><h2 id="mgr-live-roster-title">Direct reports</h2><p>Review the sample roster and daily status.</p></div><span className="mgr-overview__count">{filtered.length} {filtered.length === 1 ? 'person' : 'people'} shown</span></div>
      <div className="mgr-overview__filters"><label className="mgr-overview__search"><span>Search team</span><span className="mgr-overview__search-input"><input placeholder="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} /></span></label></div>
      <DataTable
        columns={[
          { key: "name", label: "Employee" },
          { key: "position", label: "Position" },
          { key: "attendance", label: "Attendance" },
          { key: "leave", label: "Leave" },
          { key: "taskLoad", label: "Task Load" },
        ]}
        rows={filtered}
        onRowClick={setSelected}
      />
      </section>
      <DetailPanel open={Boolean(selected)} title={selected?.name || "Employee"} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <p>{selected.position}</p>
            <p>Attendance: {selected.attendance}</p>
            <p>Leave: {selected.leave}</p>
            <p>Task load: {selected.taskLoad}</p>
          </>
        )}
      </DetailPanel>
    </div>
  );
}

export function TeamCalendar() {
  const [employee, setEmployee] = useState("All");
  const filtered = useMemo(() => (employee === "All" ? TEAM_LEAVE_EVENTS : TEAM_LEAVE_EVENTS.filter((e) => e.employee === employee)), [employee]);

  return (
    <div>
      <DemoBanner mode="WIRE" note="Leave rows are sample; no team_leave_calendar RPC is called." />
      <PageHeader title="Team Calendar" subtitle="Approved leave for direct reports." />
      <FilterBar>
        <select value={employee} onChange={(e) => setEmployee(e.target.value)}>
          <option>All</option>
          {TEAM.map((m) => <option key={m.id}>{m.name}</option>)}
        </select>
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState title="No team leave" description="No approved leave for the selected filter." />
      ) : (
        <DataTable
          columns={[
            { key: "employee", label: "Employee" },
            { key: "type", label: "Type" },
            { key: "from", label: "From" },
            { key: "to", label: "To" },
          ]}
          rows={filtered}
        />
      )}
    </div>
  );
}

export function LeaveApprovals() {
  const [items, setItems] = useState(INITIAL_APPROVALS);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState("");

  const decide = (id, status) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    setSelected(null);
    setReason("");
  };

  const pending = items.filter((item) => item.status === "pending");

  return (
    <div>
      <DemoBanner mode="WIRE" note="Requests and approve/reject are sample; no decision is written and the rejection reason is discarded." />
      <PageHeader title="Leave Approvals" subtitle="Requests routed to you." actions={<span className="nx-status-pill nx-status-pill--warning">{pending.length} pending</span>} />
      {pending.length === 0 ? (
        <EmptyState title="No pending approvals" description="All caught up." />
      ) : (
        <DataTable
          columns={[
            { key: "employee", label: "Employee" },
            { key: "type", label: "Type" },
            { key: "from", label: "From" },
            { key: "to", label: "To" },
            { key: "hours", label: "Hours" },
            { key: "status", label: "Status" },
          ]}
          rows={pending}
          onRowClick={setSelected}
        />
      )}
      <DetailPanel open={Boolean(selected)} title={selected?.employee || "Request"} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <p>{selected.type} ({selected.hours} hrs)</p>
            <p>{selected.from} to {selected.to}</p>
            <p>{selected.reason}</p>
            <textarea placeholder="Rejection reason" value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="nx-filter-bar">
              <button className="nx-btn nx-btn--primary" onClick={() => decide(selected.id, "approved")}>Approve</button>
              <button className="nx-btn nx-btn--secondary" onClick={() => decide(selected.id, "rejected")}>Reject</button>
            </div>
          </>
        )}
      </DetailPanel>
      <h3 className="nx-h3">History</h3>
      <DataTable
        columns={[
          { key: "employee", label: "Employee" },
          { key: "type", label: "Type" },
          { key: "status", label: "Status" },
        ]}
        rows={items.filter((item) => item.status !== "pending")}
      />
    </div>
  );
}

export function AttendanceExceptions() {
  const [exceptions, setExceptions] = useState(INITIAL_EXCEPTIONS);
  const [corrections] = useState(INITIAL_CORRECTIONS);
  const [selected, setSelected] = useState(null);

  const resolve = (id, listSetter) => {
    listSetter((prev) => prev.map((item) => (item.id === id ? { ...item, status: "resolved" } : item)));
    setSelected(null);
  };

  return (
    <div>
      <DemoBanner mode="WIRE" note="Exceptions and attendance corrections are sample; approve/reject only change local status." />
      <PageHeader title="Attendance Exceptions" subtitle="Team exceptions and attendance corrections." />
      <h3 className="nx-h3">Exceptions</h3>
      {exceptions.length === 0 ? (
        <EmptyState title="No exceptions" description="No team attendance exceptions." />
      ) : (
        <DataTable
          columns={[
            { key: "employee", label: "Employee" },
            { key: "date", label: "Date" },
            { key: "type", label: "Type" },
            { key: "detail", label: "Detail" },
            { key: "status", label: "Status" },
          ]}
          rows={exceptions}
          onRowClick={setSelected}
        />
      )}
      <DetailPanel open={Boolean(selected)} title={selected?.employee || "Exception"} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <p>{selected.type}</p>
            <p>{selected.detail}</p>
            <div className="nx-filter-bar">
              <button className="nx-btn nx-btn--primary" onClick={() => resolve(selected.id, setExceptions)}>Approve attendance correction</button>
              <button className="nx-btn nx-btn--secondary" onClick={() => resolve(selected.id, setExceptions)}>Reject</button>
            </div>
          </>
        )}
      </DetailPanel>
      <h3 className="nx-h3">Attendance corrections</h3>
      {corrections.length === 0 ? (
        <EmptyState title="No attendance corrections" description="No attendance corrections are pending." />
      ) : (
        <DataTable
          columns={[
            { key: "employee", label: "Employee" },
            { key: "date", label: "Date" },
            { key: "punch", label: "Punch" },
            { key: "requestedTime", label: "Requested Time" },
            { key: "reason", label: "Reason" },
            { key: "status", label: "Status" },
          ]}
          rows={corrections}
        />
      )}
    </div>
  );
}

export function TeamTasks() {
  const [tasks, setTasks] = useState(INITIAL_TEAM_TASKS);
  const [assignee, setAssignee] = useState("All");
  const [selectedAssignee, setSelectedAssignee] = useState(TEAM[0].name);
  const filtered = useMemo(() => (assignee === "All" ? tasks : tasks.filter((t) => t.assignee === assignee)), [tasks, assignee]);

  const reassign = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, assignee: selectedAssignee } : t)));
  };

  return (
    <div>
      <DemoBanner mode="PLANNED" note="Tasks are sample and reassignment is local only; there is no task backend." />
      <PageHeader title="Team Tasks" subtitle="Tasks scoped to your team." />
      <FilterBar>
        <select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
          <option>All</option>
          {TEAM.map((m) => <option key={m.id}>{m.name}</option>)}
        </select>
        <select value={selectedAssignee} onChange={(e) => setSelectedAssignee(e.target.value)}>
          {TEAM.map((m) => <option key={m.id}>{m.name}</option>)}
        </select>
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState title="No team tasks" description="No tasks for the selected filter." />
      ) : (
        <DataTable
          columns={[
            { key: "title", label: "Title" },
            { key: "assignee", label: "Assignee" },
            { key: "priority", label: "Priority" },
            { key: "due", label: "Due" },
            { key: "status", label: "Status" },
          ]}
          rows={filtered}
        />
      )}
      <div className="nx-filter-bar">
        {filtered.map((task) => (
          <button key={task.id} className="nx-btn nx-btn--secondary" onClick={() => reassign(task.id)}>
            Reassign {task.id}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TeamReports() {
  const [range, setRange] = useState("week");
  const present = TEAM.filter((m) => m.attendance === "Present").length;
  const attendanceRate = Math.round((present / TEAM.length) * 100);

  return (
    <div>
      <DemoBanner mode="PARTIAL" note="Figures are sample or derived from sample rows; the Export control does nothing." />
      <PageHeader title="Team Reports" subtitle="Attendance, leave, and task metrics." actions={<button className="nx-btn nx-btn--secondary">Export</button>} />
      <FilterBar>
        <select value={range} onChange={(e) => setRange(e.target.value)}>
          <option value="week">This week</option>
          <option value="month">This month</option>
        </select>
      </FilterBar>
      <div className="nx-filter-bar">
        <MetricCard label="Attendance Rate" value={attendanceRate} unit="%" />
        <MetricCard label="Leave Hours" value={24} unit="hrs" />
        <MetricCard label="Task Completion" value={62} unit="%" />
      </div>
      <DataTable
        columns={[
          { key: "name", label: "Employee" },
          { key: "attendance", label: "Attendance" },
          { key: "taskLoad", label: "Task Load" },
        ]}
        rows={TEAM}
      />
    </div>
  );
}
