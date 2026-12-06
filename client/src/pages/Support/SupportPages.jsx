import { useState, useMemo } from "react";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import { DemoBanner, PageHeader, MetricCard, FilterBar, DataTable, DetailPanel, EmptyState, StatusBadge } from "../../components/SharedUI.jsx";
import "./Support.css";

// Support fixtures - ticket vocabulary only, priority urgent/high/normal.
const QUEUE_TICKETS = [
  { id: "TKT-2001", subject: "VPN access request", requester: "Ava Reyes", queue: "IT", priority: "high", status: "Open", sla: "4h remaining", assignee: "Unassigned", updated: "2026-05-15" },
  { id: "TKT-2002", subject: "Laptop battery issue", requester: "Liam Cruz", queue: "IT", priority: "urgent", status: "In Progress", sla: "1h remaining", assignee: "Sam Lee", updated: "2026-05-15" },
  { id: "TKT-2003", subject: "Email MFA reset", requester: "Mia Santos", queue: "IT", priority: "normal", status: "Open", sla: "1d remaining", assignee: "Unassigned", updated: "2026-05-14" },
];

const MY_TICKETS = [
  { id: "TKT-2002", subject: "Laptop battery issue", requester: "Liam Cruz", queue: "IT", priority: "urgent", status: "In Progress", sla: "1h remaining", updated: "2026-05-15" },
  { id: "TKT-1998", subject: "Printer setup", requester: "Noah Lim", queue: "IT", priority: "normal", status: "Waiting", sla: "2d remaining", updated: "2026-05-13" },
];

const ESCALATIONS = [
  { id: "TKT-2002", subject: "Laptop battery issue", priority: "urgent", sla: "Breaching in 1h", owner: "Sam Lee", status: "In Progress" },
  { id: "TKT-1991", subject: "VPN outage", priority: "high", sla: "Breached", owner: "Sam Lee", status: "Escalated" },
];

const ARTICLES = [
  { id: "kb1", title: "VPN Setup Guide", category: "IT", status: "Published", updated: "2026-05-10" },
  { id: "kb2", title: "MFA Reset Steps", category: "IT", status: "Draft", updated: "2026-05-12" },
  { id: "kb3", title: "Printer Troubleshooting", category: "Facilities", status: "Published", updated: "2026-04-28" },
];

export function QueueInbox() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const filtered = useMemo(() => QUEUE_TICKETS.filter((t) => t.subject.toLowerCase().includes(query.toLowerCase()) || t.id.toLowerCase().includes(query.toLowerCase())), [query]);
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Tickets and SLA figures are sample; Assign to me does nothing." />
      <PageHeader title="Queue Inbox" subtitle="Tickets in your assigned queues." />
      <div className="nx-filter-bar">
        <MetricCard label="Open Tickets" value={QUEUE_TICKETS.filter((t) => t.status !== "Resolved").length} unit="tickets" />
        <MetricCard label="Unassigned" value={QUEUE_TICKETS.filter((t) => t.assignee === "Unassigned").length} unit="tickets" />
        <MetricCard label="Urgent" value={QUEUE_TICKETS.filter((t) => t.priority === "urgent").length} unit="tickets" />
      </div>
      <FilterBar>
        <input placeholder="Search tickets" value={query} onChange={(e) => setQuery(e.target.value)} />
      </FilterBar>
      <DataTable
        columns={[
          { key: "id", label: "Ticket" },
          { key: "subject", label: "Subject" },
          { key: "requester", label: "Requester" },
          { key: "priority", label: "Priority" },
          { key: "status", label: "Status" },
          { key: "sla", label: "SLA" },
          { key: "assignee", label: "Assignee" },
        ]}
        rows={filtered}
        onRowClick={setSelected}
      />
      <DetailPanel open={Boolean(selected)} title={selected?.id || "Ticket"} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <p><strong>Subject:</strong> {selected.subject}</p>
            <p><strong>Requester:</strong> {selected.requester}</p>
            <p><strong>Queue:</strong> {selected.queue}</p>
            <p><strong>Priority:</strong> {selected.priority}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>SLA:</strong> {selected.sla}</p>
            <button className="nx-btn nx-btn--primary">Assign to me</button>
          </>
        )}
      </DetailPanel>
    </div>
  );
}

export function MyAssignedTickets() {
  const [selected, setSelected] = useState(null);
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Tickets and status are sample; Update Status and the note field do not save." />
      <PageHeader title="My Assigned Tickets" subtitle="Tickets assigned to you." />
      {MY_TICKETS.length === 0 ? (
        <EmptyState title="No assigned tickets" description="You have no tickets assigned." />
      ) : (
        <DataTable
          columns={[
            { key: "id", label: "Ticket" },
            { key: "subject", label: "Subject" },
            { key: "requester", label: "Requester" },
            { key: "priority", label: "Priority" },
            { key: "status", label: "Status" },
            { key: "sla", label: "SLA" },
          ]}
          rows={MY_TICKETS}
          onRowClick={setSelected}
        />
      )}
      <DetailPanel open={Boolean(selected)} title={selected?.id || "Ticket"} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <p><strong>Subject:</strong> {selected.subject}</p>
            <p><strong>Priority:</strong> {selected.priority}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <label>Internal note<textarea placeholder="Add internal note" /></label>
            <div className="nx-filter-bar">
              <button className="nx-btn nx-btn--primary">Update Status</button>
            </div>
          </>
        )}
      </DetailPanel>
    </div>
  );
}

export function SlaEscalations() {
  return (
    <div>
      <DemoBanner mode="PLANNED" note="SLA rows are sample; there is no SLA computation and no actions." />
      <PageHeader title="SLAs & Escalations" subtitle="Tickets at risk or breached." />
      <div className="nx-filter-bar">
        <MetricCard label="At Risk" value={ESCALATIONS.filter((t) => t.sla.includes("Breaching")).length} unit="tickets" />
        <MetricCard label="Breached" value={ESCALATIONS.filter((t) => t.sla.includes("Breached")).length} unit="tickets" />
      </div>
      {ESCALATIONS.length === 0 ? (
        <EmptyState title="No escalations" description="No tickets are currently at risk." />
      ) : (
        <DataTable
          columns={[
            { key: "id", label: "Ticket" },
            { key: "subject", label: "Subject" },
            { key: "priority", label: "Priority" },
            { key: "sla", label: "SLA" },
            { key: "owner", label: "Owner" },
            { key: "status", label: "Status" },
          ]}
          rows={ESCALATIONS}
        />
      )}
    </div>
  );
}

export function KnowledgeBase() {
  const { permissions } = useAuth();
  const canManage = permissions.includes("knowledge.manage");
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => ARTICLES.filter((a) => a.title.toLowerCase().includes(query.toLowerCase())), [query]);
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Articles are sample; Edit article does nothing and there is no editor." />
      <PageHeader title="Knowledge Base" subtitle="Approved articles for support queues." />
      <FilterBar>
        <input placeholder="Search articles" value={query} onChange={(e) => setQuery(e.target.value)} />
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState title="No articles" description="No articles match your search." />
      ) : (
        <DataTable
          columns={[
            { key: "title", label: "Title" },
            { key: "category", label: "Category" },
            { key: "status", label: "Status" },
            { key: "updated", label: "Updated" },
            ...(canManage ? [{ key: "actions", label: "Actions", render: () => <button className="nx-btn nx-btn--secondary">Edit article</button> }] : []),
          ]}
          rows={filtered}
        />
      )}
    </div>
  );
}

export function QueueAnalytics() {
  return (
    <div>
      <DemoBanner mode="PLANNED" note="Metrics and charts are hardcoded sample figures." />
      <PageHeader title="Queue Analytics" subtitle="Queue performance metrics." />
      <div className="nx-filter-bar">
        <MetricCard label="Open Tickets" value={8} unit="tickets" />
        <MetricCard label="Avg First Response" value={1.4} unit="hrs" />
        <MetricCard label="SLA Met" value={92} unit="%" />
      </div>
      <DataTable
        columns={[
          { key: "queue", label: "Queue" },
          { key: "open", label: "Open" },
          { key: "breached", label: "Breached" },
          { key: "resolved", label: "Resolved" },
        ]}
        rows={[
          { queue: "IT", open: 5, breached: 1, resolved: 24 },
          { queue: "Facilities", open: 3, breached: 0, resolved: 12 },
        ]}
      />
    </div>
  );
}
