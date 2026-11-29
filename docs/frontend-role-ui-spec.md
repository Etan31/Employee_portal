# Frontend Role UI Specification and Roadmap

**Status:** accepted planning document, created 2026-11-29  
**Purpose:** define, before any redesign code is written, which pages each role sees, what is shown
on every page, and which capability code makes each page/control visible. This is a
**frontend-only** phase: no new backend calls, no persistence, no animation work, no new migrations.

This document replaces the *visual* direction in `PRODUCT.md` and `DESIGN.md` for this phase.
It does **not** replace the permission contracts in
`docs/permission-matrix-and-glossary.md`, `docs/RBAC.md`, or `docs/execution-roadmap.md`.

---

## 0. Decisions locked with the user

| ID | Decision |
|---|---|
| U1 | All five base roles get a full page-by-page specification: Employee, Manager, HR Administrator, Support Agent, System Administrator. |
| U2 | "Admin" means **System Administrator**, not HR Admin or Manager. |
| U3 | First deliverable is this written spec; design tokens are a later card. |
| U4 | Frontend-only role preview uses a mocked access context plus a small developer role switcher. |
| U5 | Visual direction: **dense light corporate console** — neutral grays, navy/blue accent, compact tables, information first. |
| U6 | App shell: **left sidebar + topbar + workspace switcher**, with permission-filtered navigation. |
| U7 | Content reuses existing `client/src/data/*` fixtures, visibly labeled as demo/sample. |
| U8 | Locked architecture stays: React SPA, Vite, hash routing, `client/src/pages|data|api|hooks`, no Tailwind, no global state library. |
| U9 | No animations in this phase. Hover/focus/disabled states are fine; motion choreography is not. |
| U10 | Desktop-first (~1440px) with a usable tablet layout; no mobile-first rebuild. |
| U11 | Clock in/out is allowed as a **client-side only** interaction (local time + local state), never a backend call. |

---

## 1. Scope and non-goals

**In scope**

- New visual system applied to the shell and every page.
- Hash-routed page inventory for all five roles, driven by capability codes.
- Page layouts, tables, cards, filters, detail panels, forms-as-UI, empty/denied states.
- A demo access fixture and role switcher so every role can be reviewed in the browser.
- A clear `Sample data` marker on any page backed by local fixtures.

**Out of scope**

- Supabase RPCs, REST endpoints, migrations, RLS, storage buckets, jobs.
- Persisting anything to `localStorage` except the demo role selection in `sessionStorage`.
- GSAP/transitions, animated charts, skeleton shimmer, page transitions.
- Sales & Leasing, multi-company, payroll, biometrics, break-glass code.
- Treating hidden UI as security enforcement. The real database still enforces access.

---

## 2. Shared design system direction (tokens come later)

| Concern | Direction |
|---|---|
| Surface | Light neutral canvas (`#F5F7FA`-class), white content panels, 1px low-contrast borders. |
| Text | Near-black primary, muted secondary; body 14–16px; compact table text 13px minimum. |
| Accent | Navy/blue for primary actions, links, active nav; status uses text + color, never color alone. |
| Density | 8/12/16/24px spacing scale; compact tables with 32–40px rows; KPI strip above content. |
| Typography | One neutral sans family for UI; tabular numerals for metrics and hours. Exact font decided in the token card. |
| Icons | Existing `Icon` component / SVG only; no emoji; every icon-only control gets an aria-label. |
| Elevation | Minimal shadows; borders and background separation instead of decorative depth. |
| Motion | None in this phase. Native focus ring and static hover/focus colors only. |

No hex values are committed until the design-token card runs through the `ui-ux-pro-max` skill.

---

## 3. Application shell

All roles share one shell. Only the sidebar sections, workspace switcher entries, and control
visibility change.

### 3.1 Sidebar

- Brand block at top, collapsible to icon rail; labels always visible in the mobile drawer.
- **Primary navigation** = permission-filtered `NAV_ITEMS` from `client/src/data/nav.js`.
- **Workspace switcher** below primary nav; lists only workspaces whose entry capability is held
  (`admin.workspace`, `hr.workspace`, `manager.workspace`, `support.workspace`).
  Employee-only accounts see no switcher section.
- Active item uses a strong left marker + accent background; no animated slide.
- Footer: brand mark and `Demo mode` indicator when the mock role switcher is active.

### 3.2 Topbar

- Breadcrumb: workspace label (if any) → page label.
- Global search: filters registered, permitted route labels; people results only with
  `directory.read`. Purely local filtering.
- Notifications bell: rendered only with `notification.read`; opens a static panel from sample
  data with local "mark read" state.
- Profile menu: My Profile, Settings, Sign out (sign-out is UI-only in demo mode).
- **Developer role switcher** (demo only): Employee / Manager / HR Admin / Support Agent /
  System Administrator / Multi-role. Changing it replaces the mock capability set and re-filters
  nav + routes immediately. It is not shown as a product feature.

### 3.3 Common page anatomy

Every page uses the same skeleton so the redesign stays consistent:

1. `Demo data` banner (local fixtures) — dismissible per session, text only.
2. Page header: title, one-line purpose, capability-derived primary action buttons.
3. KPI strip: 2–4 compact metric cards with label, value, unit, and plain-language delta text.
4. Filter bar: search input + select filters + date range where relevant; all local.
5. Content: compact data table, grouped list, calendar grid, or org tree.
6. Detail panel: right-side static panel opened from a row; fields read-only unless the capability
   allows an edit affordance (edits stay local).
7. Empty state: explicit copy (`No leave requests yet`), not a blank table.
8. Denied state: `403 — You do not have access to this page` via existing `ProtectedRoute`.

### 3.4 Routing rules

- Hash routes remain the contract: `#/time-management`, `#/team`, `#/leave-approvals`, etc.
- `ROUTES` in `data/nav.js` stays the single registry; page visibility comes from
  `permittedItems(...)` and `canAccess(...)` in `utils/access.js`.
- Workspace pages keep their two-part policy: workspace entry capability **and** page capability.
- The two shared special cases stay: `#/my-dashboard` (hidden employee view) and
  `#/leave-approvals` reused by System Admin through `leave.approve_fallback`.
- Direct URL entry to a denied route renders 403; it must never render a partial page.

---

## 4. Mock access model (frontend only)

Add `client/src/data/demoAccess.js` (no new folder) exporting:

```js
DEMO_ROLES = {
  employee:    { label: 'Employee', capabilities: [...] },
  manager:     { label: 'Manager', capabilities: [...employee, ...manager] },
  hr:          { label: 'HR Administrator', capabilities: [...] },
  support:     { label: 'Support Agent', capabilities: [...] },
  admin:       { label: 'System Administrator', capabilities: [...] },
  multi:       { label: 'Multi-role', capabilities: [...manager, ...hr] },
};
```

Rules:

- Capability arrays mirror section 3 of `docs/permission-matrix-and-glossary.md` exactly.
- No UI check uses a role name; only `permissions.includes(code)` / `canAccess(item, permissions)`.
- The demo switcher writes the chosen role key to `sessionStorage` and supplies the capability
  array to the same `useAuth()` shape the real app consumes. No Supabase call is added.
- Store the chosen role under a new key (for example `nx:demoRole`); do not reuse
  `nx:lastValidRoute` or `nx:returnTo`.
- Multi-role preview exists specifically to verify additive capabilities and workspace switching.

### 4.1 Capability sets

| Role | Capabilities (base employee set is additive to every role) |
|---|---|
| Employee | `dashboard.read`, `profile.self`, `preferences.self`, `notification.read`, `time.self`, `directory.read`, `calendar.read`, `policy.read`, `ticket.self`, `org.read`, `task.self`, `knowledge.read` |
| Manager | base + `manager.workspace`, `team.read`, `leave.approve`, `attendance.review`, `task.assign_team`, `team.report.read` |
| HR Admin | base + `hr.workspace`, `employee.read_private`, `employee.update_employment`, `leave.policy.manage`, `leave.adjust`, `holiday.manage`, `policy.publish`, `hr.request.read`, `hr.report.read`, `queue.report.read` *(flag — see §10)* |
| Support Agent | base + `support.workspace`, `ticket.triage`, `ticket.assigned`, `ticket.escalate`, `knowledge.manage`, `queue.report.read` |
| System Admin | base + `admin.workspace`, `account.read`, `account.invite`, `account.deactivate`, `role.assign`, `org.configure`, `feature_flag.manage`, `system.configure`, `integration.manage`, `audit.read_security`, `system.health`, `leave.approve_fallback` |

System Admin deliberately has **no** `hr.workspace`, `manager.workspace`, `attendance.read_hr`,
or `employee.read_private`. The fallback inbox is the only approval surface it gets.

---

## 5. Role → page inventory at a glance

`●` = full page with capability-gated controls, `○` = shared page (all roles), `—` = hidden/denied.

| Page | Employee | Manager | HR Admin | Support | System Admin |
|---|:---:|:---:|:---:|:---:|:---:|
| Dashboard / My Dashboard | ○ | ○ | ○ | ○ | ○ |
| Task Box | ○ | ○ | ○ | ○ | ○ |
| My Time | ○ | ○ | ○ | ○ | ○ |
| Employees (directory) | ○ | ○ | ○ | ○ | ○ |
| Calendar | ○ | ○ | ○ | ○ | ○ |
| HR Policies | ○ | ○ | ○ | ○ | ○ |
| Helpdesk | ○ | ○ | ○ | ○ | ○ |
| Org View | ○ | ○ | ○ | ○ | ○ |
| Profile / Settings / Notifications | ○ | ○ | ○ | ○ | ○ |
| Team Overview / Team Calendar | — | ● | — | — | — |
| Leave Approvals (manager) | — | ● | — | — | — |
| Attendance Exceptions / Team Tasks / Team Reports | — | ● | — | — | — |
| HR People Directory / Employee Records | — | — | ● | — | — |
| Attendance (HR) | — | — | ● | — | — |
| Onboarding & Offboarding | — | — | ● | — | — |
| Leave Policies / Leave Adjustments | — | — | ● | — | — |
| Holiday Calendar | — | — | ● | — | — |
| Policies & Acknowledgments | — | — | ● | — | — |
| HR Requests / HR Reports | — | — | ● | — | — |
| Queue Inbox / My Assigned Tickets | — | — | — | ● | — |
| SLAs & Escalations / Knowledge Base / Queue Analytics | — | — | ○* | ● | — |
| Accounts / Roles & Permissions | — | — | — | — | ● |
| Organization Config / Feature Flags / Integrations | — | — | — | — | ● |
| Security Audit / System Health | — | — | — | — | ● |
| Fallback Leave Approvals | — | — | — | — | ● |

`○*` HR Admin only gets Queue Analytics if `queue.report.read` is intentionally kept; flagged in §10.

---

## 6. Shared page specifications (all five roles)

Every row below is visible to every role because all base roles inherit the employee capability
set. Section-specific content changes with the active role where noted.

| Page / route | Required capability | What is shown | UI-only actions | Sample source |
|---|---|---|---|---|
| **Dashboard** `#/dashboard` | `dashboard.read` (or any workspace entry) | Role-aware KPI strip, workspace switcher card, "needs your attention" list, recent activity feed, quick links to permitted modules. Manager: pending approvals + team exceptions. HR: headcount + leave hours. Admin: accounts + audit count. Support: open tickets + SLA breaches. | Navigate to permitted routes only. | `apps.js`, `notifications.js`, `requests.js`, `timeManagement.js`, `tasks.js`, `calendarEvents.js` |
| **My Dashboard** `#/my-dashboard` (hidden) | `dashboard.read` | Compact personal view: today's clock state, leave balances, tasks due, upcoming leave. | Navigate only. | `timeManagement.js`, `tasks.js` |
| **Task Box** `#/task-box` | `task.self` | My tasks grouped by status; priority labels `critical/high/medium/low` as **text**; assignee, due date, detail panel with activity list. | Create/filter/open detail; writes stay local. Never calls them tickets. | `tasks.js`, `people.js` |
| **Time management** `#/time-management` | `time.self` | Clock card with **client-side live time** and local in/out state; today's punch timeline; attendance history table; correction request form; hour-based leave balances; leave request list with reasons/status. | Clock in/out, submit correction, filter history, open leave detail — all local state only. | `timeManagement.js`, `calendarEvents.js` |
| **Employees** `#/employees` | `directory.read` | Work-field directory table: name, position, department, manager, business email; search + department filter; detail panel with work fields only. No private HR/salary/performance fields. | Search/filter/open detail. | `people.js`, `orgData.js`, live directory shape |
| **Calendar** `#/calendar` | `calendar.read` | Month grid or agenda list, company holidays, personal events, selected-day detail. Role note: Manager's team calendar is a separate page. | Change view/date, open event detail. | `calendarEvents.js` |
| **HR Policies** `#/hr-policies` | `policy.read` | Published policy list with title, owner, effective date, version; document detail; acknowledgment state per employee. | Read/acknowledge (local state only). | `policies.js` |
| **Helpdesk** `#/helpdesk` | `ticket.self` | My tickets list, ticket detail with requester/agent thread, priority labels `urgent/high/normal`, category and status. Distinct vocabulary from Task Box. | Create ticket, filter, open detail — local only. | `helpdesk.js` |
| **Org View** `#/org-view` | `org.read` | Department/manager tree, employee count per node, selected-node detail, department filter. | Expand/collapse groups, select node. | `orgData.js`, `staff-tree.js` |
| **Profile** `#/profile` | `profile.self` | Identity fields (name, email, avatar, locale/timezone as display), read-only role chips, edit form. Never shows `role_id`, `is_active`, employment status, or HR private fields. | Edit name/avatar locally. | `auth.hooks.jsx` + sample profile |
| **Settings** `#/settings` (hidden) | `preferences.self` | Timezone, locale, notification channels, display density. Backend-pending preferences labeled as such. | Toggle controls update local UI only. | `settings.js` |
| **Notifications** (topbar panel) | `notification.read` | Grouped list with type icon, title, message, relative time, unread marker, "Mark all read". | Mark read locally. | `notifications.js` |

---

## 7. Role-specific page specifications

### 7.1 Manager — requires `manager.workspace` plus the page capability

| Page / route | Capability | What is shown | UI-only actions | Scope note |
|---|---|---|---|---|
| **Team Overview** `#/team` | `team.read` | Direct-report roster table, attendance today, leave status, task load, 3 KPI cards (present, on leave, exceptions). | Select employee, open detail, filter. | Direct reports only; no other departments. |
| **Team Calendar** `#/team-calendar` | `calendar.read` + `team.read` (nav uses `team.read`) | Week/month grid with approved leave, holidays, shifts; employee filter; selected-day list with hours/day portions. | Change date range/filter. | Approved leave for direct reports only. |
| **Leave Approvals** `#/leave-approvals` | `leave.approve` | Pending queue: employee, type, date range, total hours, reason, attachment metadata; detail panel; rejection reason field. | Approve/reject changes local status only. | Only requests routed to `approver_id = self`; self-approval control never rendered. |
| **Attendance Exceptions** `#/attendance-exceptions` | `attendance.review` | Exception list (missing punch, late, off-shift) and correction request queue with target date/event/time/reason; review panel. | Approve/reject correction locally; reason required for reject. | Team scope only; raw punches never editable. |
| **Team Tasks** `#/team-tasks` | `task.assign_team` | Team task table with assignee, priority text, due date, status; assignee picker. | Assign/reassign locally. | Tasks domain only; no ticket wording. |
| **Team Reports** `#/team-reports` | `team.report.read` | Attendance rate, leave hours by type, task completion table/chart; date range filter. | Filter and export-as-UI button (no file generated). | Derived sample figures; labeled demo. |

### 7.2 HR Administrator — requires `hr.workspace` plus the page capability

| Page / route | Capability | What is shown | UI-only actions | Scope note |
|---|---|---|---|---|
| **HR People Directory** `#/people-administration` | `employee.read_private` | Employment table: employee, department, manager, employment status, start date; HR-only field marker; detail panel. | Search/filter/open detail. | Authorized HR scope, not automatically all departments. |
| **Employee Records** `#/employee-records` | `employee.read_private` | Per-employee record with tabs: identity, employment, documents (placeholder), audit (placeholder). | Tab switching; edit affordance only with `employee.update_employment`. | HR-owned records; profile self-edit fields are separate. |
| **Attendance (HR)** `#/attendance-administration` | `attendance.read_hr` | Company attendance table with employee/date filters, punch events, daily summary, exception flags. | Filter only; read-only. | Company-wide HR scope; no punch editing. |
| **Onboarding & Offboarding** `#/employee-lifecycle` | `employee.update_employment` | Pipeline columns (onboarding, active, offboarding), employee cards, effective dates, invite/transition affordance. | Move card locally, open detail. | Invite affordance shown only if `account.invite` also held; otherwise disabled with explanatory text. |
| **Leave Policies** `#/leave-policies` | `leave.policy.manage` | Leave type table (code, name, paid flag, attachment requirement), policy editor fields (effective date, accrual, caps, allow negative), hours-only units. | Edit/save locally. | Never days; no accrual job in this phase. |
| **Leave Adjustments** `#/leave-adjustments` | `leave.adjust` | Adjustment form (employee, leave type, signed hours, mandatory reason) and ledger table with before/after balance. | Submit locally. | Reason is visually required; audit row is placeholder. |
| **Holiday Calendar** `#/holiday-administration` | `holiday.manage` | Holiday list with date, name, paid flag, year filter; add/edit form. | Add/edit locally. | Holidays affect leave-hour math later, not now. |
| **Policies & Acknowledgments** `#/policy-administration` | `policy.publish` | Policy version list, audience, effective date, acknowledged/total counts, publish/archive controls. | Publish/archive locally. | Acknowledgment data is sample. |
| **HR Requests** `#/people-requests` | `hr.request.read` | Request queue with requester, type, status, date. Marked `Planned — no workflow backend`. | Filter/open detail only. | No schema invented in this phase. |
| **HR Reports** `#/people-reports` | `hr.report.read` | Headcount by department, turnover, leave hours by type, tables/charts with date filter. | Filter only. | Sample figures; labeled demo. |

### 7.3 Support Agent — requires `support.workspace` plus the page capability

| Page / route | Capability | What is shown | UI-only actions | Scope note |
|---|---|---|---|---|
| **Queue Inbox** `#/queues` | `ticket.triage` | Queue tabs (IT, HR, Payroll), ticket list with priority/SLA/requester text, triage detail panel. | Triage locally, switch queue. | Assigned queues only; cross-queue rows never seeded into view. |
| **My Assigned Tickets** `#/assigned-tickets` | `ticket.assigned` | Assigned ticket list, status/priority controls, thread detail. | Update status/notes locally. | Only tickets assigned to the viewer. |
| **SLAs & Escalations** `#/escalations` | `ticket.escalate` | SLA breach table with remaining/overdue time as text, escalation reason field. | Escalate locally. | Priority vocabulary is urgent/high/normal, never task priorities. |
| **Knowledge Base** `#/knowledge-base` | `knowledge.read` (`knowledge.manage` for edit) | Article list by category, article detail, "Edit article" button only when `knowledge.manage` is present. | Read; edit locally when permitted. | All roles can read; only Support edits by default. |
| **Queue Analytics** `#/queue-analytics` | `queue.report.read` | Ticket volume, response time, SLA attainment, backlog by queue; date filter. | Filter only. | Assigned queue scope. |

### 7.4 System Administrator — requires `admin.workspace` plus the page capability

| Page / route | Capability | What is shown | UI-only actions | Scope note |
|---|---|---|---|---|
| **Accounts** `#/accounts` | `account.read` | Account table: id, email, active status, role chips; Invite (`account.invite`) and Suspend (`account.deactivate`) controls rendered conditionally. | Invite/suspend locally. | Only id/email/active fields; no private profile data. |
| **Roles & Permissions** `#/roles-permissions` | `role.assign` | Roles table, permission grid by capability code, role assignment panel, audit note, last-admin guard explanation. | Assign/remove locally. | Capability codes are the source of truth, never role names. |
| **Organization Configuration** `#/organization-configuration` | `org.configure` | Department tree, edit form, parent selector. | Add/edit locally. | Config scope; separate from HR employment edits. |
| **Feature Flags** `#/feature-flags` | `feature_flag.manage` | Flag list with code, scope, rollout state, toggle; audit note. | Toggle locally. | Explicit, audited capability. |
| **Integrations** `#/integrations` | `integration.manage` | Integration cards with name, status, last sync, config placeholder. | Open detail only. | No real secrets or endpoints rendered. |
| **Security Audit** `#/security-audit` | `audit.read_security` | Audit table with actor, action, entity, before/after summary, reason, request id, timestamp; filters. | Filter only; read-only. | No edit/delete affordance anywhere. |
| **System Health** `#/system-health` | `system.health` | Health cards (API, database, worker), incident list, job status table. | Filter only. | Sample statuses, labeled demo. |
| **Fallback Leave Approvals** `#/leave-approvals` | `leave.approve_fallback` | Same inbox layout as Manager Leave Approvals, filtered to explicitly routed requests; explanatory text about fallback routing. | Approve/reject locally. | **No** HR attendance, no company-wide leave history, no other workspace. |

---

## 8. Permission-to-control rules

These rules apply on every page, not only in navigation:

| Condition | UI result |
|---|---|
| Missing workspace entry capability | Workspace section hidden; direct route renders 403. |
| Missing page capability | Row hidden from sidebar; direct route renders 403. |
| Missing action capability (for example `account.invite`) | Button not rendered. If the concept must be explained, render disabled with a plain-language reason. |
| `leave.approve_fallback` without `leave.approve` | Fallback inbox shown; no other approval or HR surface. |
| `knowledge.read` without `knowledge.manage` | Article list/detail shown; Edit button absent. |
| Employee-only account | No workspace switcher section at all. |
| Multi-role account | Union of capabilities; duplicate nav entries de-duplicated by `id`. |
| Any sample data | `Sample data` banner on the page; no wording that implies live data. |

Scope (own / team / HR / queue / config / fallback) is reflected in **which rows are seeded into
the view**, not just which buttons appear. The mock fixtures must never seed rows a role should
not see, even though nothing is enforced server-side in this phase.

---

## 9. Shared component inventory (build once, reuse everywhere)

| Component | Purpose | State |
|---|---|---|
| `DemoBanner` | Fixed `Sample data` label with session dismiss. | Local only |
| `PageHeader` | Title, subtitle, capability-gated action slot. | Static |
| `MetricCard` | Label, value, unit, text-only delta. | Static |
| `FilterBar` | Search + selects + date range. | Local state |
| `DataTable` | Compact rows, sortable headers, status column, row click. | Local state |
| `StatusBadge` | Text + color status, accessible label. | Static |
| `DetailPanel` | Right-side read-only field panel; optional edit slot. | Local open/close |
| `EmptyState` | Explicit no-data copy with optional action. | Static |
| `WorkspaceSwitcher` | Capability-filtered workspace list. | Local selection |
| `RoleSwitcher` | Demo-only role capability selector. | `sessionStorage` |
| `FormField` + `ConfirmDialog` | Consistent labels, helper text, inline validation copy. | Local state |

`PageStub` stays as the fallback for planned routes and must say `Planned — no workflow backend`
instead of looking like a finished page.

---

## 10. Open items / flags to confirm before coding those cards

1. **HR + `queue.report.read`:** migration 007 grants it to HR Admin, and the permission matrix
   calls it out as an open question. Recommendation: keep it visible in the demo spec but mark it
   `decision pending`; the user will confirm whether HR keeps Queue Analytics.
2. **My Dashboard:** currently hidden and maps to the employee Dashboard component. Decide in card
   F1 whether it stays as an alias or becomes a distinct compact employee home.
3. **Notification settings:** Settings page has display-only values; mark timezone/locale/channel
   persistence as backend-pending, not implemented.
4. **Fallback approver identity:** show the configured approver by name only if a fixture exists;
   otherwise use a generic `Fallback approver` label. No account lookup in this phase.
5. **Sales & Leasing:** remains `Planned` and gets no route, page, or permission code in this phase.
6. **Existing spinner/loading shell:** decide in F0 whether to keep the current loading markup as
   static text or replace with the new `EmptyState`; no new animation either way.

---

## 11. Frontend roadmap cards

Use **one card per prompt**, in order. Every card is UI + routing only.

### F0 — Shell, demo access, and design tokens

- **Goal:** establish the new light dense shell and a working role preview before any page redesign.
- **Read first:** this document §§0–4, `client/src/data/nav.js`, `utils/access.js`, `App.jsx`,
  `DashboardLayout.jsx`, `docs/permission-matrix-and-glossary.md` §3.
- **Scope:** run `ui-ux-pro-max --design-system` for the corporate dense console, persist tokens,
  rebuild the sidebar/topbar/workspace switcher/role switcher and shared components in §9.
  Wire the mock capability set through the existing `useAuth()` shape.
- **Out of scope:** redesigning page bodies, RPCs, animations, Tailwind, new folders.
- **Done when:** each of the six demo roles shows a different permitted nav; denied URLs render 403;
  no page body has been restyled yet; `pnpm build` passes.
- **Next:** F1.

### F1 — Shared employee pages

- **Goal:** apply the new page anatomy to the eleven shared pages in §6.
- **Read first:** §6, §9, `docs/permission-matrix-and-glossary.md` §1 critical distinctions.
- **Scope:** Dashboard, My Dashboard, Task Box, Time management layout, Employees, Calendar,
  HR Policies, Helpdesk, Org View, Profile, Settings, plus the notification panel.
  Keep tasks/tickets vocabulary separate. Keep private HR fields out of the directory/profile.
- **Out of scope:** live clock logic beyond local state, backend writes, charts from real data.
- **Done when:** all roles can open these pages with the same visual skeleton; every fixture-backed
  page has a `Sample data` banner; `pnpm build` passes.
- **Next:** F2.

### F2 — Employee-focused interaction pass

- **Goal:** make the Time management page feel complete as a frontend-only surface.
- **Read first:** §6 Time management row, U11, `hooks/useClock.js`, `data/timeManagement.js`.
- **Scope:** client-side live clock, local clock in/out state, punch timeline, correction form,
  hour-based balance cards, leave request list, empty states.
- **Out of scope:** RPC calls, storage, validation against a real policy engine.
- **Done when:** clock advances locally; buttons change local status; no network request is added;
  hours (not days) are shown everywhere.
- **Next:** F3.

### F3 — Manager workspace

- **Goal:** deliver all six manager pages in §7.1 with team-scoped sample rows.
- **Read first:** §7.1, §8, `data/nav.js` manager modules.
- **Scope:** Team Overview, Team Calendar, Leave Approvals, Attendance Exceptions, Team Tasks,
  Team Reports. Reuse `DataTable`, `DetailPanel`, `StatusBadge`.
- **Out of scope:** cross-department rows, self-approval controls, real decision writes.
- **Done when:** Employee cannot open any manager route; Manager sees only team-scoped fixtures;
  approval/rejection changes local status only.
- **Next:** F4.

### F4 — HR workspace

- **Goal:** deliver all ten HR pages in §7.2 with HR-only field treatment.
- **Read first:** §7.2, `docs/permission-matrix-and-glossary.md` §5 and §9, §10 flag 1.
- **Scope:** People Directory, Employee Records, Attendance, Lifecycle, Leave Policies, Leave
  Adjustments, Holiday Calendar, Policies & Acknowledgments, HR Requests (planned label), HR Reports.
- **Out of scope:** salary/performance fields, real policy publishing, multi-company, accrual jobs.
- **Done when:** HR sees private employment fields; Manager/Admin without HR grants see none;
  planned pages are explicitly labeled; adjustments show hours and mandatory reason.
- **Next:** F5.

### F5 — Support workspace

- **Goal:** deliver all five support pages in §7.3 with ticket/task separation intact.
- **Read first:** §7.3, permission matrix §1 critical distinctions, `data/helpdesk.js`.
- **Scope:** Queue Inbox, My Assigned Tickets, SLAs & Escalations, Knowledge Base, Queue Analytics.
- **Out of scope:** queue membership schema, SLA jobs, cross-queue rows.
- **Done when:** no ticket is called a task; priority uses urgent/high/normal text; Edit article is
  visible only with `knowledge.manage`.
- **Next:** F6.

### F6 — System Administrator workspace

- **Goal:** deliver the eight admin surfaces in §7.4, including the fallback inbox.
- **Read first:** §7.4, `docs/RBAC.md` §4–5, `docs/execution-roadmap.md` A1–A2 cards.
- **Scope:** Accounts, Roles & Permissions, Organization Config, Feature Flags, Integrations,
  Security Audit, System Health, Fallback Leave Approvals.
- **Out of scope:** real invites/toggles/audit writes, break-glass flow, HR or manager data access.
- **Done when:** Admin sees no HR/Manager/Support workspace; fallback inbox contains only routed
  requests; audit and health pages are read-only.
- **Next:** F7.

### F7 — Cross-role review and handoff

- **Goal:** verify the whole frontend surface role by role and freeze it before backend wiring.
- **Read first:** this document in full, `docs/permission-matrix-and-glossary.md` §7.
- **Scope:** walk every role through every permitted page and one denied URL; check capability
  gating of buttons; confirm sample labels; check light-mode contrast, keyboard focus, 44×44px
  touch targets, no horizontal scroll, no horizontal overflow in tables; run build.
- **Out of scope:** new pages, new permissions, backend work, animation work.
- **Done when:** a role/page checklist is appended to `docs/activity-log.md`; no unresolved
  UI permission mismatch remains; `pnpm build` passes.
- **Next:** a separate backend-wiring roadmap, only after this phase is reviewed.

---

## 12. Done definition for every F card

1. Only hash routes from `data/nav.js` are used; no new router library.
2. Page/control visibility is capability-driven; no role-name conditionals.
3. Every fixture-backed page carries a `Sample data` marker.
4. No new network call, migration, persistence, or animation is introduced.
5. `pnpm build` passes and no new lint errors are added.
6. `docs/activity-log.md` receives a short append-only entry.

---

## 13. Decision record

| Date | Decision | Supersedes / notes |
|---|---|---|
| 2026-11-29 | Visual redesign ignores current design; dense light console with sidebar + topbar + workspace switcher. | Supersedes `PRODUCT.md` "preserve existing employee layout" and `DESIGN.md` visual direction for this frontend phase only. |
| 2026-11-29 | Frontend phase uses mock capabilities + dev role switcher; capability codes remain the visibility contract. | No change to `docs/permission-matrix-and-glossary.md`; UI hiding is still not enforcement. |
| 2026-11-29 | Clock in/out is client-side only in this phase. | Does not change migration 010 RPC contract; RPC wiring remains a later phase. |
| 2026-11-29 | Locked architecture (React SPA, Vite, hash routing, no Tailwind/global state) is retained. | Confirms `docs/execution-roadmap.md` §2 decisions A1–A11. |
