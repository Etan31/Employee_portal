import { useState, useMemo } from "react";
import { DemoBanner, PageHeader, MetricCard, FilterBar, DataTable, DetailPanel, EmptyState } from "../../components/SharedUI.jsx";
import "./Admin.css";

const INITIAL_FLAGS = [
  { id: "f1", code: "ui.v2_shell", scope: "Global", rollout: "Enabled", description: "New shell layout" },
  { id: "f2", code: "helpdesk.kb", scope: "Support", rollout: "Disabled", description: "Knowledge base module" },
  { id: "f3", code: "reports.beta", scope: "HR", rollout: "Canary", description: "Beta reports" },
];

const INTEGRATIONS = [
  { id: "i1", name: "Email Provider", status: "Connected", lastSync: "2026-05-15 09:00" },
  { id: "i2", name: "SSO Directory", status: "Pending", lastSync: "Never" },
  { id: "i3", name: "Payroll Export", status: "Disconnected", lastSync: "2026-05-01 18:30" },
];

const HEALTH_CARDS = [
  { label: "API", value: "Healthy", unit: "" },
  { label: "Database", value: "Healthy", unit: "" },
  { label: "Worker", value: "Degraded", unit: "" },
];

const JOBS = [
  { id: "j1", name: "Identity sync", status: "Success", lastRun: "2026-05-15 08:00" },
  { id: "j2", name: "Notification digest", status: "Running", lastRun: "2026-05-15 09:15" },
  { id: "j3", name: "Audit export", status: "Failed", lastRun: "2026-05-14 23:00" },
];

const FALLBACK_REQUESTS = [
  { id: "fb1", employee: "Ava Reyes", type: "Annual Leave", from: "2026-05-21", to: "2026-05-22", hours: 16, reason: "Manager unavailable; routed to fallback", status: "pending" },
  { id: "fb2", employee: "Liam Cruz", type: "Sick Leave", from: "2026-05-18", to: "2026-05-18", hours: 8, reason: "Escalated by routing rule", status: "pending" },
];

const DEPARTMENTS = [
  { id: "d1", name: "Engineering", parent: "Company" },
  { id: "d2", name: "Quality", parent: "Engineering" },
  { id: "d3", name: "Design", parent: "Product" },
];

export function OrganizationConfig() {
  const [rows, setRows] = useState(DEPARTMENTS);
  const [selected, setSelected] = useState(null);
  return (
    <div>
      <DemoBanner mode="PARTIAL" note="Departments are sample; Save (local) only closes the panel and does not persist." />
      <PageHeader title="Organization Configuration" subtitle="Department structure and config scope." />
      <p className="nx-small">Config scope only; separate from HR employment edits.</p>
      <DataTable columns={[{ key: "name", label: "Department" }, { key: "parent", label: "Parent" }]} rows={rows} onRowClick={setSelected} />
      <DetailPanel open={Boolean(selected)} title={selected?.name || "Department"} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <label>Name<input defaultValue={selected.name} /></label>
            <label>Parent<input defaultValue={selected.parent} /></label>
            <button className="nx-btn nx-btn--primary" onClick={() => setSelected(null)}>Save (local)</button>
          </>
        )}
      </DetailPanel>
    </div>
  );
}

export function FeatureFlags() {
  const [flags, setFlags] = useState(INITIAL_FLAGS);
  const toggle = (id) => setFlags((prev) => prev.map((f) => f.id === id ? { ...f, rollout: f.rollout === "Enabled" ? "Disabled" : "Enabled" } : f));
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Flags are sample; nothing reads them and Toggle only changes local state." />
      <PageHeader title="Feature Flags" subtitle="Explicit, audited capability flags." />
      <p className="nx-small">Changes are local sample state; no real toggle writes.</p>
      <DataTable
        columns={[
          { key: "code", label: "Code" },
          { key: "scope", label: "Scope" },
          { key: "rollout", label: "Rollout" },
          { key: "description", label: "Description" },
          { key: "action", label: "Action", render: (_, row) => <button className="nx-btn nx-btn--secondary" onClick={() => toggle(row.id)}>Toggle</button> },
        ]}
        rows={flags}
      />
    </div>
  );
}

export function Integrations() {
  const [selected, setSelected] = useState(null);
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Cards are status placeholders; there are no connections or endpoints." />
      <PageHeader title="Integrations" subtitle="Integration status and configuration placeholders." />
      <p className="nx-small">No real secrets or endpoints rendered.</p>
      <DataTable columns={[{ key: "name", label: "Integration" }, { key: "status", label: "Status" }, { key: "lastSync", label: "Last Sync" }]} rows={INTEGRATIONS} onRowClick={setSelected} />
      <DetailPanel open={Boolean(selected)} title={selected?.name || "Integration"} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Last sync:</strong> {selected.lastSync}</p>
            <p className="nx-small">Configuration placeholder. No secrets shown.</p>
          </>
        )}
      </DetailPanel>
    </div>
  );
}

export function SystemHealth() {
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Service and job statuses are sample; no live checks run." />
      <PageHeader title="System Health" subtitle="Sample service and job status. Read-only." />
      <div className="nx-filter-bar">
        {HEALTH_CARDS.map((card) => <MetricCard key={card.label} label={card.label} value={card.value} unit={card.unit} />)}
      </div>
      <h3 className="nx-h3">Jobs</h3>
      <DataTable columns={[{ key: "name", label: "Job" }, { key: "status", label: "Status" }, { key: "lastRun", label: "Last Run" }]} rows={JOBS} />
    </div>
  );
}

export function FallbackLeaveApprovals() {
  const [items, setItems] = useState(FALLBACK_REQUESTS);
  const [selected, setSelected] = useState(null);
  const pending = items.filter((i) => i.status === "pending");
  const decide = (id, status) => { setItems((prev) => prev.map((i) => i.id === id ? { ...i, status } : i)); setSelected(null); };
  return (
    <div>
      <DemoBanner mode="WIRE" note="Requests and approve/reject are sample; no decision RPC is called and fallback config is not saved." />
      <PageHeader title="Fallback Leave Approvals" subtitle="Only requests explicitly routed to fallback approval." />
      <p className="nx-small">Fallback routing inbox. No HR attendance, no company-wide leave history, no other workspace data.</p>
      {pending.length === 0 ? <EmptyState title="No routed requests" description="No leave requests are currently routed to fallback approval." /> : (
        <DataTable
          columns={[{ key: "employee", label: "Employee" }, { key: "type", label: "Type" }, { key: "from", label: "From" }, { key: "to", label: "To" }, { key: "hours", label: "Hours" }, { key: "status", label: "Status" }]}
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
            <div className="nx-filter-bar">
              <button className="nx-btn nx-btn--primary" onClick={() => decide(selected.id, "approved")}>Approve</button>
              <button className="nx-btn nx-btn--secondary" onClick={() => decide(selected.id, "rejected")}>Reject</button>
            </div>
          </>
        )}
      </DetailPanel>
    </div>
  );
}
