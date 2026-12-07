# Frontend UI Audit — Employee Portal

> **Historical audit — superseded for frontend behavior on 2026-12-07.** Use [UI Control Inventory (F01)](./ui-control-inventory.md) for the source-verified baseline and [frontend-first completion cards](./frontend-first-ui-completion-prompts.md) for the approved demo requirements. The findings below are retained as historical guidance, not current implementation or database-readiness evidence.
>
> Corrections: Profile, Employees and Org View do not render DemoBanner. Sample pages pass WIRE/PARTIAL/PLANNED, not a uniform DEMO label. Accounts mounts StaffAdministration with `accounts`, making its HR editor branch unreachable; no route currently mounts that editor. Profile writes directly through the Supabase profiles adapter. Dashboard does consume shared pending leave counts. Calendar event detail, policy detail/accordion, task status editing, Support status dropdown and Org zoom/pan are absent. Unknown routes render NotFound; no current registered route reaches PageStub. F01 did not verify deployed services or complete cross-role flows.

**Date:** 2026-12-06
**Scope:** every route, page, modal, mock dataset, context/store, helper, API call, and SQL migration in the repository.
**Mode:** read-only audit. No application files were changed.
**Companion document:** [`ui-completion-prompts.md`](./ui-completion-prompts.md) — page-by-page prompts derived from this audit.

---

## Overall verdict

The repository contains two products joined at the navigation bar:

1. **A real identity/directory/administration slice** — login, profile display name, employee directory, org chart, staff administration, invitations, roles, audit, and access control.
2. **A fully mocked HR/operations product** — leave, attendance, tasks, tickets, policies, calendar, settings, and the manager/HR/support/admin workspaces. It looks interactive but writes nowhere.

The most important discovery: **SQL for a correct leave/attendance system already exists (`010_attendance_leave.sql`) with validation, balances, approvals, ledger, audit, notifications, and clock-in blocking — and the frontend calls none of it.** There is also **no tickets table at all**, despite two separate ticket UIs.

### Backend readiness at a glance

| Page / module | Backend status |
|---|---|
| Profile, Employees, Org View | Real RPC-backed |
| Staff Administration, Roles & Permissions, Security Audit, Invitations | Real RPC-backed |
| Time Management (clock, attendance, leave, balances, corrections) | Real RPCs exist in `010`; UI is mock |
| Manager Leave Approvals, Team Attendance, Team Calendar | Real RPCs exist in `010`; UI is mock |
| HR Attendance, Leave Policies (partly), Leave Adjustments, Holidays | Real tables/RPCs exist in `010`; UI is mock |
| Calendar (holidays/team leave) | Real RPCs exist; UI uses mock events |
| Dashboard (time/leave widgets) | Can compose from existing RPCs; no dashboard RPC |
| Task Box, Manager Team Tasks | No backend tables/RPCs |
| Helpdesk, all Support ticket pages | No backend tables/RPCs |
| HR Policies, Policy Administration, acknowledgments | No backend tables/RPCs |
| HR Requests, HR Reports, Team Reports, Queue Analytics | No backend workflow; sample figures |
| Settings, Notifications | No frontend/backend connection; SQL exists for notifications/preferences |
| Admin Organization Config, Feature Flags, Integrations, System Health, Fallback Approvals | Mock / read-only / local state |
| Auth, Accept Invitation, Account provisioning | Real |

---

# Section 1 — Workflow-by-Workflow Audit

## 1.1 Employee Profile: fields, editability, persistence, cross-role behavior

**Implementation:** `client/src/pages/Profile/Profile.jsx`
**Real data source:** `staffRpc('my_staff_record')` → `public.my_staff_record()` in `supabase/migrations/008_identity_foundation.sql` (lines 112–120).
**Real write path:** `updateUserProfile()` → Express `PUT /api/protected/profiles/:userId` (`server/routes/profiles.routes.js`, lines 8–21), allowing only `first_name`, `last_name`, `avatar_url` on `public.profiles`.

### Fields actually rendered

| UI field | Backing field | Rendered? | Notes |
|---|---|---|---|
| Display name | `profiles.first_name/last_name` | Yes — hero and edit form | Real, persisted |
| Avatar | `profiles.avatar_url` | No | API accepts it; no upload/UI |
| Email under name | `user.email` (auth email) | Yes | Not `employees.work_email` |
| Job title | `employees.job_title` | Yes | Read-only |
| Department | `departments.name` via `my_staff_record` | Yes | Read-only |
| Staff number | `employees.employee_no` | Yes | Read-only |
| Company | `companies.name` | Yes | Read-only |
| Reporting manager | joined `employees.manager_name` | Yes | Read-only |
| Start date | `employees.hire_date` | Yes | Read-only |
| Company timezone | `companies.timezone` | Yes | Read-only |
| Portal roles | `get_access_context` roles | Yes | Read-only |
| Personal email / phone / emergency contact | `employee_private` table exists | **No** | Not returned by `my_staff_record`, not rendered |
| Employment status / account status | `employees.employment_status/account_status` | **No** | Not shown to the employee |
| Work email | `employees.work_email` | **No** | Hero shows auth email instead |
| Probation, personal details, address, birth date | Do not exist in schema | **No** | FAQ claims they are editable |

### Editability matrix

| Field group | Employee (self) | Manager | HR Administrator | System Administrator |
|---|---|---|---|---|
| First/last display name | **Editable**, real (`PUT /profiles/:id`) | No | No employee-profile editor | No |
| Avatar | API allows, no UI | No | No | No |
| Employee no, department, manager, job title, hire date | Read-only | No | **Editable**, real (`save_staff_record`) | No |
| Work email | Read-only | No | Displayed read-only; immutable when editing (RPC rejects changes) | No |
| Employment status | Not shown | No | Not directly editable; Lifecycle page is mock | No |
| Account status | Not shown | No | **Editable**, real (`set_staff_access`: active/suspended/deactivated) | Role/account administration |
| Personal/contact/emergency data | Not available | No | Not available | No |
| Roles | Read-only | Read-only | No | **Editable**, real (`RoleAdministration`) |

### Key profile findings

- **Only the display name is self-service.** The profile page says “Employment records are maintained by HR” and “Contact HR to correct your employment or reporting information.”
- **HR edits `employees.first_name/last_name`, but `save_staff_record` does not update `profiles.first_name/last_name`.** Invitation acceptance updates profiles once; later HR corrections do not. The top-bar/Profile hero name can diverge from the HR record.
- **Profile renders a `DemoBanner`** (“Sample data — this view is not connected to a backend”) even though it is one of the real-backed pages.
- **No Manager view of an individual’s profile exists.** Manager “Team” is a directory-style roster, not a route into employee records.
- **FAQ is false:** `client/src/data/helpdesk.js` FAQ #3 instructs users to open Profile → Personal Details → Contact → Edit mobile/personal email. No such UI or backing data is exposed.

---

## 1.2 Leave balances and attendance: storage, display, mutation, cross-role reflection

### Where the employee sees it

`client/src/pages/TimeManagement/TimeManagement.jsx` renders data from `client/src/data/timeManagement.js`:

| Display | Data | Values |
|---|---|---|
| Leave balance cards | `LEAVE_BALANCES` (lines 68–73) | Annual 15 total / 3 used, Sick 10/1, Bereavement 3/0, LWOP 9/0 |
| Quick stats | `QUICK_STATS` (lines 107–112) | “Leave Hours Taken 24”, “Remaining Hours 96”, “Hours Absent 8”, avg 9:06 |
| Weekly attendance | `ATTENDANCE_WEEK` (lines 75–83) | Hardcoded 9–15 May 2026, logged hours/late minutes/type |
| Monthly attendance | `ATTENDANCE_MONTH` (lines 90–105) | Generated deterministically from a fixed hours pattern for May 2026 |
| Attendance metrics | `ATTENDANCE_METRICS` (lines 123–127) | Hardcoded averages |
| Upcoming holidays | Derived from `PH_HOLIDAYS` in `calendarEvents.js` | Mock |
| Clock in/out | Local component state | No persistence |
| Corrections | Local component state | No persistence |

### What the database actually has (unused)

`supabase/migrations/010_attendance_leave.sql` already defines:

- `leave_types`, `leave_policies`, `leave_ledger_entries`
- `leave_requests`, `leave_request_days`, `leave_request_attachments`, `leave_request_events`
- `shifts`, `employee_shifts`
- `attendance_events`, `attendance_correction_requests`
- `holidays`

and RPCs:

- `my_leave_balances()` — returns `balance_hours`, `used_hours`, `pending_hours`
- `employee_leave_balances(p_employee_id)`
- `my_attendance(p_from, p_to)` — events, leave, holidays
- `team_attendance`, `team_leave_calendar`
- `clock_attendance(p_event_type, p_occurred_at)`
- `request_attendance_correction`, `review_attendance_correction`
- `create_leave_request`, `decide_leave_request`, `cancel_leave_request`
- `my_leave_requests`, `pending_leave_approvals`, `staff_leave_requests`
- `leave_catalog`

**None of these RPCs are called by the client.** The only RPC calls in the frontend are `my_staff_record`, `staff_directory`, `staff_administration`, `save_staff_record`, `create_department`, `request_staff_invitation`, `set_staff_access`, `accept_staff_invitation`, `get_access_audit`, and `get_staff_audit`.

### Cross-role reflection

| Surface | Data source | Reflects employee’s Time Management changes? |
|---|---|---|
| Employee Time Management | `data/timeManagement.js` + shared `appData` leave requests | n/a |
| Manager → Team Overview / Attendance | `TEAM` constant in `ManagerPages.jsx` | No |
| Manager → Leave Approvals | `INITIAL_APPROVALS` constant | No |
| Manager → Team Calendar | `TEAM_LEAVE_EVENTS` constant | No |
| HR → Attendance Administration | Local `EMPLOYEES`/attendance constants in `HRPages.jsx` | No |
| HR → Leave Adjustments | Local ledger constant | No |
| Calendar (all roles) | `data/calendarEvents.js` | No |
| Dashboard | `calendarEvents.js`, `tasks.js`, local constants | No |
| SQL | Real tables/RPCs | Not called |

There is **no shared balance or attendance store anywhere**. The only shared client state (`appData.hooks.jsx`) holds notifications, tasks, and leave requests — not balances or attendance.

### Semantic drift inside the balance UI

- `LEAVE_BALANCES` uses `total` and `used` with no unit.
- Quick-stat labels append “hrs”, implying hours.
- The FAQ says “Each card shows days used and days remaining.”
- SQL uses hours (`balance_hours`, `total_hours`, `leave_ledger_entries.amount`).
- Legacy `v1/002_time_management.sql` uses `leave_balances.total_days/used_days`.

The same screen mixes a days mental model, an hours label, and a days-based FAQ.

---

## 1.3 Leave request: submission, approval/rejection, and effects

### Actual UI flow

1. **Employee submits** in `TimeManagement.jsx` (`LeaveRequestSidebar`; handler around lines 893–906).
2. The modal collects leave type, recipients from mock `RECIPIENTS` (Sarah Jenkins/HR Manager, Marcus Chen/Direct Manager, Elena Rodriguez/HR Partner), `dateFrom`, `dateTo`, reason, message, and attachment filename.
3. On submit, the handler generates `lr${Date.now()}` and calls `addLeaveRequest(...)` from `useAppData`.
4. The request appears in the **Pending Requests** panel on the same page.
5. It is lost on refresh (in-memory context only).

### What does not happen

| Expected effect | Actual |
|---|---|
| Persist to database | No — no `create_leave_request` call |
| Debit leave balance | No |
| Add to Manager approval queue | No — Manager uses `INITIAL_APPROVALS` |
| Add to team calendar | No — Calendar uses `calendarEvents.js` |
| Create a task | No |
| Create a notification | No — notifications are a separate seeded mock list |
| Write audit/history | No |
| Validate overlap, balance, working days, attachments | No — SQL RPC would, but is bypassed |
| Approver routing (manager/fallback) | No — employee picks arbitrary recipients |

### Manager approval flow

`ManagerPages.jsx` → `LeaveApprovals`:

- Reads `INITIAL_APPROVALS` with shape `{ employee, type, from, to, hours, status }`.
- Approve/reject mutate local `items`.
- Rejection reason is typed into local state but **never stored on the item or sent anywhere**.
- Approve and reject use the same mock detail view; no decision payload, ledger, or notification.
- No connection to `appData.leaveRequests` or TimeManagement.

### SQL’s correct flow (unused)

`create_leave_request` in `010` validates dates, partial-day rules, overlaps, working days, holidays, shift hours; computes `total_hours`; checks paid-leave balance minus pending; resolves approver (`manager_id`, then company fallback); inserts request, per-day rows, event, audit, notification.

`decide_leave_request` checks approver identity; enforces attachment requirement; re-checks balance; writes negative ledger `usage`; updates status, decision reason, event, audit, employee notification.

`cancel_leave_request` allows pending cancellation by the employee; approved cancellation by approver/HR; reverses ledger; writes audit/event.

This is the workflow the UI should call.

---

## 1.4 Helpdesk: creation, visibility, controls, search/filter

**Implementation:** `client/src/pages/Helpdesk/Helpdesk.jsx` + `client/src/data/helpdesk.js`

### Employee Helpdesk

- Loads static `TICKETS` (5 seeded rows) via dynamic import.
- “New Ticket” form collects subject, category, priority, description.
- Submit creates a local ticket:
  - `id: HD-${1000 + list.length + 1}`
  - status `Open`
  - **description is discarded** — never placed on the ticket object
- List is local state only; refresh resets it.
- **No ticket detail view.** Clicking a row does nothing.
- **No search, no filters, no status changes, no assignment, no comments.**
- FAQ accordion works; FAQ content describes workflows that do not exist (profile contact editing, day-based balances).
- Seed statuses: `Open`, `In Progress`, `Resolved`; priorities: `Low`, `Medium`, `High`.

### Support workspace

| Module | Behavior |
|---|---|
| Queue Inbox | Separate `QUEUE_TICKETS` dataset (`TKT-####`), local search by subject/id, row selection, watch/assign controls. **“Assign to me” has no handler.** |
| My Assigned Tickets | Separate assigned dataset, status dropdown, **“Update Status” has no handler**; internal note textarea is uncontrolled and never saved. |
| SLAs & Escalations | Read-only escalation table; no actions. |
| Knowledge Base | Local `ARTICLES`; search works locally; status `Published/Draft`; no editor wired to persistence. |
| Queue Analytics | Hardcoded metrics/charts. |

### Cross-role ticket disconnect

- Employee Helpdesk IDs: `HD-1042`, etc.; Support queue IDs: `TKT-####`.
- Statuses: employee `Open/In Progress/Resolved`; support `Open/In Progress/Waiting/Escalated`.
- Priorities: employee `Low/Medium/High`; support `urgent/high/normal`.
- HR has an “HR Requests” queue unrelated to tickets.
- **No `tickets` table, no ticket RPC, no shared ticket store.** Support cannot see employee-created tickets; employees cannot see support updates.

---

# Section 2 — All Other Features & Cross-Role Flows

## 2.1 Dashboard (`#/dashboard`, `#/my-dashboard`)

- Greeting/identity likely from auth/profile.
- Metric cards, “My Tasks,” “Requests,” announcements, birthdays, team leave, quick links.
- Data comes from `data/tasks.js`, `data/calendarEvents.js`, and local constants.
- Request tiles are customizable via local state (`DEFAULT_REQUEST_IDS`); customization is not persisted.
- Request types include `flow`, `letter`, `feedback`, `advance`, `expense`, `separation`, `shift`, `overtime`, `travel`, `training`. **None has a route, form, table, or workflow.**
- No dashboard RPC.

## 2.2 Task Box (`#/task-box`)

- Uses `appData.hooks.jsx` shared `tasks` seeded from `data/tasks.js`.
- Tasks use `OPEN`, `IN_PROGRESS`, `BLOCKED`, `DONE`; priorities `HIGH`, `MEDIUM`, `LOW`.
- Task creation supports priority **`Urgent`**, which the Task Box filter does not offer.
- Status changes and creation persist only in memory.
- Manager `TeamTasks` uses a separate `INITIAL_TEAM_TASKS` list with different employee names; reassignment mutates local state only.
- No tasks table/RPC; no audit/notification.

## 2.3 Employees directory (`#/employees`, `#/team`)

- **Real backend:** `getDirectory()` → `staff_directory` RPC (UUID identity schema).
- Search by name/position and unit filter work over the real directory.
- `teamOnly` uses the SQL `team_only` scope.
- **Still renders `DemoBanner`**, inaccurately.
- No employee detail route, no actions, no link to profile/staff record.
- Manager “Team Overview” does **not** use this real directory — it uses the mock `TEAM` constant.

## 2.4 Calendar (`#/calendar`)

- Month grid with leave/holiday/birthday events from `data/calendarEvents.js`.
- Filters and event detail modal operate locally.
- `LEAVE_EVENTS` status enum is `approved`, `sick`, `pending` — **`sick` is modeled as a status**, not a leave type.
- `PH_HOLIDAYS` is shared with TimeManagement, but leave events are not connected to leave requests.
- Approved leave in SQL surfaces through `team_leave_calendar`; UI never calls it.
- No create/edit event flow.

## 2.5 HR Policies (`#/hr-policies`)

- Policy list, categories, detail/accordion, search/filter local.
- Entirely mock data from `data/policies.js`.
- No acknowledgments, versions, publishing, or acceptance tracking.
- HR → Policies & Acknowledgments and Admin policy pages are separate local mock implementations with `Publish`/`Archive` controls that do nothing (`PolicyAdministration` Publish is `setItems(prev => prev)`; Archive dead).
- FAQ references “13th Month Pay Guidelines” on this page; content is static.

## 2.6 Org View (`#/org-view`)

- Uses real `staff_directory` data through `getDirectory()` and `OrgChartView`/`orgData` helpers.
- Builds hierarchy from `manager_id`/`manager_name`.
- Search/filter and zoom/pan are local UI.
- Genuine data-backed view; no editing.

## 2.7 Settings (`#/settings`)

- Notification preferences persist to `localStorage` key `nx:prefs:notifications`.
- Date/time preferences persist to `localStorage` key `nx:prefs:datetime`.
- No Supabase read/write, despite `v1/003_notification_preferences.sql` and `v1/004_datetime_preferences.sql`.
- Security/session/theme areas are presentation-only or local.
- Route is hidden from navigation but reachable.

## 2.8 Manager Workspace

Modules: Team Overview, Team Calendar, Leave Approvals, Attendance Exceptions, Team Tasks, Team Reports.

| Module | Findings |
|---|---|
| Team Overview | Mock `TEAM` (4 people), attendance statuses, search, detail panel. Not the real directory or attendance. |
| Team Calendar | Mock `TEAM_LEAVE_EVENTS`, employee filter. Not `team_leave_calendar`. |
| Leave Approvals | Local `INITIAL_APPROVALS`; approve/reject local; rejection reason lost; no balance/calendar/task/notification effect. |
| Attendance Exceptions | Local `INITIAL_EXCEPTIONS` and `INITIAL_CORRECTIONS`; “Approve correction” and “Reject” both call `resolve(..., "resolved")`, so rejection is indistinguishable. |
| Team Tasks | Local `INITIAL_TEAM_TASKS`; filter by assignee; reassign works only in local state. |
| Team Reports | Hardcoded/derived from mock `TEAM`; range selector local. |

Manager pages never call `pending_leave_approvals`, `team_attendance`, `team_leave_calendar`, `review_attendance_correction`, or any task RPC.

## 2.9 HR Workspace

Modules: HR People Directory, Employee Records, Attendance, Onboarding & Offboarding, Leave Policies, Leave Adjustments, Holiday Calendar, Policies & Acknowledgments, HR Requests, HR Reports.

| Module | Findings |
|---|---|
| HR People Directory / Employee Records | Independent mock `EMPLOYEES` (4 people), not `staff_administration`. The real editor is under Admin → Accounts (`StaffAdministration`). |
| Attendance | Mock attendance rows/summaries; no `team_attendance`. |
| Onboarding & Offboarding | Local `EmployeeLifecycle`; status changes local only. Real lifecycle exists partially via `set_staff_access`/invitations. |
| Leave Policies | Editable local policy inputs; most fields unwired; Save does not persist. |
| Leave Adjustments | Local ledger; “before” balance read from the last global ledger row rather than the selected employee. |
| Holiday Calendar | `HolidayCalendarHr`; Add Holiday form Save does nothing. |
| Policies & Acknowledgments | `PolicyAdministration`; Publish is a no-op, Archive dead, local list only. |
| HR Requests | Local queue with `Open`/`In progress`; no detail/action persistence. |
| HR Reports | Hardcoded charts/metrics. |

## 2.10 Support Workspace

Covered in 1.4. Additional notes:

- `ticket.triage`/`ticket.assigned` permissions exist in navigation, but no ticket tables/RPCs exist.
- SLA/escalation data is fabricated; no SLA computation.
- Knowledge Base articles are local; no link to tickets or policies.
- Support cannot see HR requests; HR cannot see support tickets.

## 2.11 System Administration

Modules: Accounts, Roles & Permissions, Organization Configuration, Feature Flags, Integrations, Security Audit, System Health, Fallback Leave Approvals.

| Module | Reality |
|---|---|
| Accounts | **Real**: `StaffAdministration` — list, create/edit staff, create department, request invitation, suspend/reactivate/deactivate, view invitation state. Writes via `save_staff_record`, `create_department`, `request_staff_invitation`, `set_staff_access`. |
| Roles & Permissions | **Real**: `RoleAdministration` — roles, grants, user-role assignment; uses `get_access_audit`/`get_staff_audit`. |
| Organization Configuration | Local form; “Save (local)” does not persist. Company timezone/name in DB cannot be changed here. |
| Feature Flags | Local toggles; nothing reads them. |
| Integrations | Read-only placeholder cards; no OAuth/connection state. |
| Security Audit | **Real**: `AccessAudit` merges role audit and staff audit RPCs. |
| System Health | Static/health UI; no live DB/service checks wired. |
| Fallback Leave Approvals | Local state; never writes `companies.fallback_leave_approver_id`. |

## 2.12 Workspace, login, invitations

- `DashboardHome`, `Workspace`, `PageStub`, `ErrorPage` provide shell/placeholder behavior; `PageStub` is used for unavailable modules.
- `ProtectedRoute` + auth context genuinely gate routes by permission; navigation is filtered by grants.
- `Login` uses real Supabase auth.
- `DEMO_ROLES` and `createDemoAccess` provide a DEV-only role switcher (employee, manager, HR, support, admin, multi).
- `AcceptInvitation` is real: sets password, calls `accept_staff_invitation`, refreshes access.
- Invitations are real end-to-end: HR requests → admin sends via Express `/api/protected/invitations/:staffId/send` → employee accepts.

## 2.13 Notifications

- `appData.hooks.jsx` seeds a mock notification list with `user_id: null`.
- Only read/unread mutations exist; no fetch, inserts, or real-time subscription.
- SQL `notifications` table exists (v2/003 and used by 010), but the frontend never reads or writes it.
- No notification bell wiring to backend; no leave/ticket/task notifications in mock UI.

---

# Section 3 — Field & Schema Drift Report

## 3.1 Employee identity: four incompatible populations

| Source | People | Shape / identifiers |
|---|---|---|
| `data/people.js` | `ME` + 4 `ROSTER` | Mock names, roles, units |
| Manager `TEAM` (`ManagerPages.jsx`) | 4 | Different names, attendance status |
| HR `EMPLOYEES` (`HRPages.jsx`) | 4 | Different names/emails/statuses |
| `calendarEvents.js` leave events | 16 events | Different employee names again |
| SQL `employees` | Real UUID rows | `employee_no`, `work_email`, `department_id`, `manager_id`, etc. |
| SQL `profiles` | Auth identities | `id` = auth user, display name/email |

There is **no stable employee key shared by mocks**. The same person cannot be traced from a dashboard task to a manager approval to an HR record to a calendar event.

## 3.2 Leave field-name drift

| Concept | TimeManagement | Manager | Calendar | SQL 010 | SQL v1/002 |
|---|---|---|---|---|---|
| Employee | implicit current user | `employee` | `name`/`employee` | `employee_id`, `employee_name` | `employee_id` |
| Leave type | `leaveType` | `type` | `type` (but `sick` is status) | `leave_type_id`, `leave_type` | `leave_type` |
| Start | `dateFrom` | `from` | `start`/`date` | `start_date` | `start_date` |
| End | `dateTo` | `to` | `end`/`date` | `end_date` | `end_date` |
| Duration | implicit | `hours` | implicit | `total_hours` | `total_days` |
| Status | `pending/approved/rejected` | `pending/approved/rejected` | `approved/sick/pending` | `pending/approved/rejected/cancelled` | `pending/approved/rejected` |
| Balance | `total`, `used` | none | none | `balance_hours`, `used_hours`, `pending_hours` | `total_days`, `used_days` |
| Reason | `reason` + `message` | none | none | `reason`, `decision_reason` | `reason` |
| Approver | `recipients[]` (arbitrary) | none | none | `approver_id` (manager/fallback) | `approver_id` |

Additional drift: `recipients` can contain HR or peers; SQL only permits the direct manager or configured fallback. Attachment is a filename string in the UI; SQL expects a storage object with MIME/size.

## 3.3 Attendance drift

| Concept | UI | SQL |
|---|---|---|
| Daily record | `{ label, date, loggedHours, lateMinutes, type }` | event rows `{ event_type, occurred_at, local_date, timezone, source }` |
| Status | `normal/weekend/leave` | derived (no status column) |
| Corrections | local array `{ id, ...form }` | `attendance_correction_requests` with status/reviewer/reason |
| Summary | hardcoded `avgWorkHours: "9:06"` | must be computed from events |
| Clock | local toggle | `clock_attendance` with duplicate/open-shift/leave checks |

`ATTENDANCE_WEEK` includes 9 May 2026 as both “weekend” with 8.5 logged hours — internally contradictory data.

## 3.4 Ticket drift

| Concept | Employee Helpdesk | Support | SQL |
|---|---|---|---|
| ID | `HD-1042` | `TKT-1042` | **No table** |
| Status | `Open/In Progress/Resolved` | `Open/In Progress/Waiting/Escalated` | none |
| Priority | `Low/Medium/High` | `urgent/high/normal` | none |
| Category | `it/hr/payroll/facilities/access` | category strings | none |
| Assignee | none | `assignee: "Unassigned"`/name | none |
| Description | collected then discarded | absent | none |
| Messages | none | internal note textarea (uncontrolled) | none |

The employee and support ticket universes cannot be joined by ID, status, priority, or person.

## 3.5 Task drift

| Concept | Task Box | Manager Team Tasks |
|---|---|---|
| Seed | `data/tasks.js` | `INITIAL_TEAM_TASKS` |
| Assignee | current user | mock team names |
| Status | `OPEN/IN_PROGRESS/BLOCKED/DONE` | same enum |
| Priority | `HIGH/MEDIUM/LOW`, create adds `Urgent` | `HIGH/MEDIUM/LOW` |
| Persistence | in-memory shared store | component state |
| Backend | none | none |

## 3.6 Status/enum inventory

- Leave: `pending`, `approved`, `rejected`, `cancelled` (SQL); `pending/approved/rejected` (UI); `approved/sick/pending` (calendar).
- Attendance: `normal/weekend/leave` (UI); `clock_in/clock_out` (SQL); `pending/approved/rejected/cancelled` (corrections).
- Tickets: `Open/In Progress/Resolved` vs `Open/In Progress/Waiting/Escalated`.
- HR requests: `Open/In progress`.
- Manager exceptions: `pending/resolved`.
- Policies/KB: `Published/Draft`.
- Employment: `pending_onboarding/active/suspended/terminated`.
- Account: `invited/active/suspended/deactivated`.
- Profile: `is_active` boolean (separate from both).
- Invitation: `requested/sending/sent/accepted/cancelled`.

There is no shared status vocabulary between modules, and several tables use booleans where others use enums for the same concept.

## 3.7 SQL generation conflict

The migration tree contains **two incompatible foundations**:

**Legacy v1 path**
- `v1/001_initial_schema.sql`: `employees` with `SERIAL`/integer IDs and many personal tables.
- `v1/002_time_management.sql`: `leave_balances.total_days/used_days`, day-based leave.
- `v1/003`/`v1/004`: notification and datetime preferences.

**Current UUID path**
- `006_rbac.sql`: roles/permissions/user_roles.
- `007_hr_support_authorization.sql`: authorization scopes.
- `008_identity_foundation.sql`: UUID `companies`, `departments`, `employees`, `employee_private`, `staff_invitations`, `staff_audit`; RPCs used by the client.
- `009_permission_gaps.sql`: added capabilities.
- `010_attendance_leave.sql`: UUID leave/attendance, hours ledger, RPCs.

If v1 is applied first, `008`’s `CREATE TABLE public.employees` collides; the data models cannot coexist as-is. The client clearly expects **008+010**, so v1/002 is dead schema for the current product.

Additional conflicts:
- `v2/002_profiles.schema.sql` gives `profiles` a single `role_id`; 008 uses `user_roles` many-to-many.
- `v2/003_notifications.sql` defines `notifications` with `user_id`, `message`, `is_read`; 010 inserts into it consistently, but the UI does not.
- `v1/002` balance tables overlap semantically with 010’s ledger; keeping both guarantees divergent balances.

## 3.8 Profile/name/email drift

- Profile writes `profiles.first_name/last_name`.
- HR writes `employees.first_name/last_name`.
- Invitation acceptance copies staff names into profiles once.
- Login/hero uses auth email; directory uses `employees.work_email`.
- `staff_directory` returns `manager_name`, `department`; profile uses `department`/`company`/`timezone` aliases from `my_staff_record`.
- No trigger keeps profile and employee names synchronized.

## 3.9 Settings/notification drift

- UI prefs keys: `nx:prefs:notifications`, `nx:prefs:datetime` in `localStorage`.
- SQL prefs: `notification_preferences` and datetime preference tables from v1.
- Notification mock rows use `user_id: null`; SQL rows require a profile UUID.
- No client `my_notifications`/mark-read RPC.

## 3.10 Dashboard/service-request drift

- Ten request tiles have no route, table, status, form, or transaction.
- “Requests” customizer stores IDs in local state only.
- Announcements/birthdays have no schema; birthdays are derived from mock people.
- Quick links point to mock pages, creating the illusion of a connected suite.

---

# Section 4 — Disconnected / Mock-Only / Dead UI Inventory

Legend: **L** = local state only; **M** = static mock data; **D** = control does nothing; **R** = real backend.

| Area | UI surface | What it appears to do | Reality |
|---|---|---|---|
| Profile | Edit display name | Saves name | **R** — real `PUT /profiles` |
| Profile | Employment details | HR-maintained record | **R** read; no edit |
| Profile | Avatar | — | No UI; API would accept |
| Profile | Demo banner | Warns “not connected” | Incorrect — page is real |
| Time Management | Balance cards | Show leave balances | **M** `LEAVE_BALANCES` |
| Time Management | Quick stats | Show hours taken/remaining/absent | **M** hardcoded |
| Time Management | Attendance week/month | Show logs/late/leave | **M** generated |
| Time Management | Clock in/out | Records time | **L** component state; no RPC |
| Time Management | Correction form | Submits correction | **L** array only |
| Time Management | New leave request | Submits request | **L** shared context; resets on reload |
| Time Management | Pending requests | Live queue | **L** shared context; only this page reads it |
| Time Management | History | Past requests | **M** `LEAVE_REQUESTS` |
| Time Management | Holidays | Upcoming holidays | **M** derived from calendar mock |
| Helpdesk | Ticket list | My tickets | **M** `TICKETS` |
| Helpdesk | New ticket | Creates ticket | **L**; description discarded |
| Helpdesk | Ticket row | Open detail | **D** no handler |
| Helpdesk | Search/filter | — | Absent |
| Helpdesk | FAQ | Answers | **M**; contains false claims |
| Dashboard | Metrics/tasks/requests/announcements/birthdays/team leave | Personalized dashboard | **M** local constants |
| Dashboard | Request tile customizer | Choose tiles | **L** state only |
| Dashboard | Request tiles (10 types) | Open workflows | **D** no routes/tables |
| Task Box | Create/status/filter | Manage tasks | **L** shared context |
| Task Box | Urgent priority | Create urgent task | **L**; filter has no Urgent |
| Employees | Directory/search/filter | Browse staff | **R** `staff_directory` |
| Employees | Demo banner | Warns mock | Incorrect |
| Calendar | Month grid/filters/detail | Team calendar | **M** `calendarEvents.js` |
| Calendar | Leave events | Approved/pending/sick | **M**; `sick` misused as status |
| HR Policies | Policy library | Read policies | **M** `policies.js` |
| HR Policies | Acknowledgment/download | — | **D** no backend |
| Org View | Org chart/search | Live organization | **R** directory-derived |
| Settings | Notification prefs | Save preferences | **L** localStorage |
| Settings | Date/time prefs | Save preferences | **L** localStorage |
| Settings | Security/session | Manage account | **M/D** |
| Manager | Team Overview | Live team attendance | **M** `TEAM` |
| Manager | Team Calendar | Team leave | **M** `TEAM_LEAVE_EVENTS` |
| Manager | Leave Approvals | Approve/reject | **L**; reason lost; no effects |
| Manager | Attendance Exceptions | Approve/reject corrections | **L**; both buttons same outcome |
| Manager | Team Tasks | Assign/reassign | **L** |
| Manager | Team Reports | Reports | **M** |
| HR | People Directory/Records | Manage employees | **M** `EMPLOYEES`; real editor is Admin→Accounts |
| HR | Attendance | Company attendance | **M** |
| HR | Lifecycle | Onboard/offboard | **L** |
| HR | Leave Policies | Edit/save | **L/D** most inputs unwired |
| HR | Leave Adjustments | Adjust balances | **L**; wrong “before” source |
| HR | Holiday Calendar | Add holiday | **D** Save no-op |
| HR | Policy Administration | Publish/Archive | **D** no-op / dead |
| HR | HR Requests | Queue | **L** |
| HR | Reports | Reports | **M** |
| Support | Queue Inbox | Search, select, assign | **L/M**; “Assign to me” **D** |
| Support | My Assigned Tickets | Update status/notes | **L/D**; update button dead, note unsaved |
| Support | SLAs & Escalations | Monitor SLA | **M** read-only |
| Support | Knowledge Base | Search articles | **L/M** |
| Support | Queue Analytics | Analytics | **M** hardcoded |
| Admin | Accounts | Staff CRUD/invite/access | **R** |
| Admin | Roles & Permissions | Grant roles | **R** |
| Admin | Organization Configuration | Save company/org settings | **L** “Save (local)” |
| Admin | Feature Flags | Toggle flags | **L** nothing consumes them |
| Admin | Integrations | Connect services | **D** read-only cards |
| Admin | Security Audit | Audit log | **R** |
| Admin | System Health | Live health | **M/D** |
| Admin | Fallback Leave Approvals | Configure fallback | **L** never saved |
| Workspace | Accept Invitation | Set password/activate | **R** |
| Login | Demo role switcher | Switch roles | DEV-only real auth helper |
| Global | Notifications | Bell/list/read | **L** seeded; no backend |
| Global | Demo banner | “Sample data” warning | **M** shown on real and mock pages alike |

---

# Section 5 — Finalized SQL Schema Draft

This draft treats **008 + 010 as authoritative**, discards the serial/day-based v1 foundation, and adds the missing task/ticket/notification-preference backing. It is a target-state schema, not an applied migration. It intentionally does **not** model dashboard request tiles, announcements, birthdays, feature flags, integrations, or organization config — those have no defined behavior and should not get tables yet.

## 5.1 Design decisions

- UUID keys throughout; `profiles.id` = `auth.users.id`.
- Employee identity is `employees`; private data is `employee_private`; names in `profiles` are presentation-only and must be synchronized by trigger.
- Leave **balance is derived from `leave_ledger_entries`**, never stored as `total/used`.
- All leave is computed in hours. Days, if needed, are `hours / shift_hours`.
- Canonical statuses are lowercase snake_case across leaves, attendance, tasks, and tickets.
- Tickets use one queue and one ID sequence; `HD-`/`TKT-` prefixes are display formatting, not schema.
- Every mutation writes `staff_audit` and, where relevant, `notifications`.

## 5.2 Proposed `011_consolidated_schema.sql`

```sql
-- 011_consolidated_schema.sql (draft)
-- Target state: supersedes v1/001, v1/002, v2/002, and duplicate notification tables.
-- Retain 006 RBAC tables: roles, permissions, role_permissions, user_roles.
begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  timezone text not null default 'Asia/Manila',
  active boolean not null default true,
  fallback_leave_approver_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  created_at timestamptz not null default now(),
  unique (company_id, name),
  unique (id, company_id)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  first_name text,
  last_name text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  auth_user_id uuid unique references public.profiles(id) on delete set null,
  employee_no text not null,
  first_name text not null check (length(trim(first_name)) between 1 and 100),
  last_name text not null check (length(trim(last_name)) between 1 and 100),
  work_email text not null,
  department_id uuid,
  manager_id uuid,
  job_title text,
  hire_date date,
  employment_status text not null default 'pending_onboarding'
    check (employment_status in ('pending_onboarding','active','suspended','terminated')),
  account_status text not null default 'invited'
    check (account_status in ('invited','active','suspended','deactivated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, employee_no),
  unique (id, company_id),
  check (manager_id is distinct from id),
  foreign key (department_id, company_id) references public.departments(id, company_id),
  foreign key (manager_id, company_id) references public.employees(id, company_id)
);

create unique index if not exists employees_work_email_unique
  on public.employees (lower(work_email));

alter table public.companies
  add constraint companies_fallback_approver_fk
  foreign key (fallback_leave_approver_id) references public.employees(id) on delete set null;

create table if not exists public.employee_private (
  employee_id uuid primary key references public.employees(id) on delete cascade,
  personal_email text,
  personal_phone text,
  emergency_contact_name text,
  emergency_contact_phone text,
  birth_date date,
  address text,
  updated_at timestamptz not null default now()
);

create table if not exists public.staff_invitations (
  employee_id uuid primary key references public.employees(id) on delete cascade,
  state text not null default 'requested'
    check (state in ('requested','sending','sent','accepted','cancelled')),
  requested_by uuid not null references public.profiles(id),
  requested_at timestamptz not null default now(),
  sent_by uuid references public.profiles(id),
  sent_at timestamptz,
  accepted_at timestamptz,
  attempt_id uuid,
  lease_until timestamptz,
  expires_at timestamptz
);

create table if not exists public.staff_audit (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  employee_id uuid references public.employees(id),
  action text not null,
  reason text not null,
  details jsonb not null default '{}',
  occurred_at timestamptz not null default now()
);

-- Keep presentation names synchronized with the HR record.
create or replace function public.sync_employee_display_name() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.auth_user_id is not null then
    update public.profiles
       set first_name = new.first_name,
           last_name  = new.last_name,
           updated_at = now()
     where id = new.auth_user_id;
  end if;
  return new;
end;
$$;

drop trigger if exists employees_sync_display_name on public.employees;
create trigger employees_sync_display_name
after insert or update of first_name, last_name, auth_user_id
on public.employees
for each row execute function public.sync_employee_display_name();

-- ---------------------------------------------------------------------------
-- Shifts and holidays
-- ---------------------------------------------------------------------------
create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  code text not null check (length(trim(code)) between 1 and 40),
  name text not null check (length(trim(name)) between 1 and 100),
  start_time time not null,
  end_time time not null,
  break_minutes integer not null default 60 check (break_minutes between 0 and 240),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code),
  unique (id, company_id)
);

create table if not exists public.employee_shifts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null,
  shift_id uuid not null,
  effective_from date not null,
  effective_to date,
  created_at timestamptz not null default now(),
  check (effective_to is null or effective_to >= effective_from),
  foreign key (employee_id, company_id) references public.employees(id, company_id),
  foreign key (shift_id, company_id) references public.shifts(id, company_id),
  unique (id, company_id)
);

create table if not exists public.holidays (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  holiday_date date not null,
  name text not null check (length(trim(name)) between 1 and 120),
  is_paid boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, holiday_date),
  unique (id, company_id)
);

-- ---------------------------------------------------------------------------
-- Leave
-- ---------------------------------------------------------------------------
create table if not exists public.leave_types (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  code text not null check (length(trim(code)) between 1 and 40),
  name text not null check (length(trim(name)) between 1 and 100),
  unit text not null default 'hours' check (unit in ('hours')),
  color text not null default 'blue',
  display_order integer not null default 0,
  requires_attachment boolean not null default false,
  attachment_after_hours numeric,
  is_paid boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code),
  unique (id, company_id)
);

create table if not exists public.leave_policies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  leave_type_id uuid not null,
  accrual_method text not null default 'manual'
    check (accrual_method in ('manual','annual','monthly')),
  accrual_rate numeric not null default 0 check (accrual_rate >= 0),
  max_balance numeric check (max_balance is null or max_balance >= 0),
  carryover_max numeric check (carryover_max is null or carryover_max >= 0),
  allow_negative boolean not null default false,
  effective_from date not null default current_date,
  effective_to date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (effective_to is null or effective_to >= effective_from),
  foreign key (leave_type_id, company_id) references public.leave_types(id, company_id),
  unique (company_id, leave_type_id, effective_from),
  unique (id, company_id)
);

create table if not exists public.leave_ledger_entries (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null,
  leave_type_id uuid not null,
  entry_type text not null
    check (entry_type in ('accrual','usage','adjustment','carryover','expiry','reversal')),
  amount numeric not null check (amount <> 0),
  effective_date date not null,
  reason text not null check (length(trim(reason)) between 3 and 500),
  reference_type text,
  reference_id uuid,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  foreign key (employee_id, company_id) references public.employees(id, company_id),
  foreign key (leave_type_id, company_id) references public.leave_types(id, company_id),
  unique (id, company_id)
);

create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null,
  leave_type_id uuid not null,
  approver_id uuid not null,
  start_date date not null,
  end_date date not null,
  start_time time,
  end_time time,
  total_hours numeric not null check (total_hours > 0),
  reason text,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','cancelled')),
  submitted_at timestamptz not null default now(),
  decided_by uuid references public.profiles(id),
  decided_at timestamptz,
  decision_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date),
  check ((start_time is null and end_time is null)
      or (start_time is not null and end_time is not null)),
  check (start_time is null or start_date = end_date),
  check (reason is null or length(reason) <= 1000),
  check (decision_reason is null or length(trim(decision_reason)) between 3 and 500),
  foreign key (employee_id, company_id) references public.employees(id, company_id),
  foreign key (leave_type_id, company_id) references public.leave_types(id, company_id),
  foreign key (approver_id, company_id) references public.employees(id, company_id),
  unique (id, company_id)
);

create table if not exists public.leave_request_days (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  leave_request_id uuid not null,
  work_date date not null,
  hours numeric not null check (hours > 0),
  day_portion text check (day_portion is null or day_portion in ('full','am','pm')),
  created_at timestamptz not null default now(),
  foreign key (leave_request_id, company_id)
    references public.leave_requests(id, company_id) on delete cascade,
  unique (leave_request_id, work_date),
  unique (id, company_id)
);

create table if not exists public.leave_request_attachments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  leave_request_id uuid not null,
  storage_path text not null check (length(trim(storage_path)) between 1 and 500),
  file_name text not null check (length(trim(file_name)) between 1 and 255),
  mime_type text not null check (length(trim(mime_type)) between 1 and 120),
  size_bytes bigint not null check (size_bytes > 0),
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  foreign key (leave_request_id, company_id)
    references public.leave_requests(id, company_id) on delete cascade,
  unique (id, company_id)
);

create table if not exists public.leave_request_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  leave_request_id uuid not null,
  actor_id uuid references public.profiles(id),
  action text not null
    check (action in ('submitted','approved','rejected','cancelled','reassigned','attachment_added','reversed')),
  from_status text,
  to_status text,
  reason text,
  created_at timestamptz not null default now(),
  foreign key (leave_request_id, company_id)
    references public.leave_requests(id, company_id) on delete cascade,
  unique (id, company_id)
);

-- ---------------------------------------------------------------------------
-- Attendance
-- ---------------------------------------------------------------------------
create table if not exists public.attendance_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null,
  event_type text not null check (event_type in ('clock_in','clock_out')),
  occurred_at timestamptz not null,
  local_date date not null,
  timezone text not null,
  source text not null default 'web'
    check (source in ('web','mobile','correction','import')),
  correction_request_id uuid,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  foreign key (employee_id, company_id) references public.employees(id, company_id),
  unique (id, company_id)
);

create table if not exists public.attendance_correction_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  employee_id uuid not null,
  target_date date not null,
  requested_event_type text not null
    check (requested_event_type in ('clock_in','clock_out')),
  requested_time timestamptz not null,
  reason text not null check (length(trim(reason)) between 3 and 500),
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','cancelled')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  decision_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (employee_id, company_id) references public.employees(id, company_id),
  unique (id, company_id)
);

create unique index if not exists attendance_correction_pending_unique
  on public.attendance_correction_requests (employee_id, target_date, requested_event_type)
  where status = 'pending';

-- ---------------------------------------------------------------------------
-- Tasks
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 200),
  description text,
  assignee_id uuid not null,
  created_by uuid references public.profiles(id),
  status text not null default 'open'
    check (status in ('open','in_progress','blocked','done')),
  priority text not null default 'medium'
    check (priority in ('low','medium','high','urgent')),
  due_date date,
  source_type text,
  source_id uuid,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (assignee_id, company_id) references public.employees(id, company_id),
  unique (id, company_id)
);

-- ---------------------------------------------------------------------------
-- Support tickets
-- ---------------------------------------------------------------------------
create table if not exists public.ticket_categories (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  code text not null check (length(trim(code)) between 1 and 40),
  name text not null check (length(trim(name)) between 1 and 100),
  is_active boolean not null default true,
  unique (company_id, code),
  unique (id, company_id)
);

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  ticket_no text not null,
  requester_id uuid not null,
  assignee_id uuid,
  category_id uuid not null,
  subject text not null check (length(trim(subject)) between 1 and 200),
  description text,
  status text not null default 'open'
    check (status in ('open','in_progress','waiting','escalated','resolved','closed')),
  priority text not null default 'medium'
    check (priority in ('low','medium','high','urgent')),
  sla_due_at timestamptz,
  resolved_at timestamptz,
  resolution_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (requester_id, company_id) references public.employees(id, company_id),
  foreign key (assignee_id, company_id) references public.employees(id, company_id),
  foreign key (category_id, company_id) references public.ticket_categories(id, company_id),
  unique (company_id, ticket_no),
  unique (id, company_id)
);

create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  ticket_id uuid not null,
  author_id uuid not null references public.profiles(id),
  body text not null check (length(trim(body)) between 1 and 5000),
  is_internal boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (ticket_id, company_id) references public.tickets(id, company_id) on delete cascade,
  unique (id, company_id)
);

create table if not exists public.ticket_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  ticket_id uuid not null,
  actor_id uuid references public.profiles(id),
  action text not null,
  from_status text,
  to_status text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now(),
  foreign key (ticket_id, company_id) references public.tickets(id, company_id) on delete cascade,
  unique (id, company_id)
);

-- ---------------------------------------------------------------------------
-- Notifications and preferences
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (length(trim(type)) between 1 and 50),
  title text not null check (length(trim(title)) between 1 and 255),
  message text,
  entity_type text,
  entity_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  notification_preferences jsonb not null default '{}',
  date_format text not null default 'MMM d, yyyy',
  time_format text not null default 'HH:mm',
  timezone text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists employees_company_idx on public.employees (company_id);
create index if not exists employees_manager_idx on public.employees (manager_id);
create index if not exists employees_department_idx on public.employees (department_id);
create index if not exists leave_requests_employee_idx
  on public.leave_requests (employee_id, status, start_date desc);
create index if not exists leave_requests_approver_idx
  on public.leave_requests (approver_id, status, submitted_at);
create index if not exists leave_request_days_date_idx on public.leave_request_days (work_date);
create index if not exists leave_ledger_employee_idx
  on public.leave_ledger_entries (employee_id, leave_type_id, effective_date);
create index if not exists attendance_events_employee_idx
  on public.attendance_events (employee_id, occurred_at desc);
create index if not exists tasks_assignee_idx on public.tasks (assignee_id, status, due_date);
create index if not exists tickets_requester_idx on public.tickets (requester_id, created_at desc);
create index if not exists tickets_assignee_idx on public.tickets (assignee_id, status, sla_due_at);
create index if not exists notifications_user_idx
  on public.notifications (user_id, is_read, created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Apply to employees, departments, leave_types, leave_policies, leave_requests,
-- attendance_correction_requests, tasks, tickets, companies, user_preferences.

commit;
```

## 5.3 Required RPC surface

**Existing, keep and wire**

- `my_staff_record`, `staff_directory`, `staff_administration`, `save_staff_record`, `create_department`
- `request_staff_invitation`, `claim_staff_invitation`, `finish_staff_invitation`, `accept_staff_invitation`, `set_staff_access`
- `get_access_context`, `get_access_audit`, `get_staff_audit`
- `my_leave_balances`, `employee_leave_balances`, `my_leave_requests`, `staff_leave_requests`
- `pending_leave_approvals`, `team_leave_calendar`, `team_attendance`
- `create_leave_request`, `decide_leave_request`, `cancel_leave_request`, `add_leave_attachment`
- `clock_attendance`, `my_attendance`, `request_attendance_correction`, `review_attendance_correction`
- `leave_catalog`, `adjust_leave_balance`
- `save_leave_type`, `save_leave_policy`, `save_holiday`, `save_shift`, `assign_shift`, `set_fallback_leave_approver`

**Missing, add for the audited UI**

- `my_tasks()`, `team_tasks()`, `create_task(...)`, `update_task_status(...)`, `reassign_task(...)`
- `create_ticket(...)`, `my_tickets()`, `queue_tickets(...)`, `assign_ticket(...)`, `update_ticket_status(...)`, `add_ticket_message(...)`, `ticket_detail(...)`
- `my_notifications()`, `mark_notification_read(...)`, `mark_all_notifications_read()`
- `get_user_preferences()`, `save_user_preferences(...)`
- `dashboard_summary()` — one scoped read for counts, tasks, upcoming leave, announcements, birthdays

## 5.4 RLS and write policy

- Direct table writes revoked from `anon`/`authenticated`; all mutations through `security definer` RPCs.
- RLS read scope:
  - self: own employee row, own leave, own attendance, own tasks, own tickets, own notifications
  - manager: direct reports for team attendance/leave/tasks
  - HR: company scope gated by `employee.read_private`, `attendance.read_hr`, `leave.adjust`, `leave.policy.manage`, `holiday.manage`, `employee.update_employment`
  - support: queue scope gated by `ticket.triage`/`ticket.assigned`; internal messages only with the internal-note capability
  - admin: RBAC/audit/config only; not implicit access to private HR data
- Every mutation that changes employment, leave, attendance, ticket assignment/status, or access writes `staff_audit`.
- Notifications are inserted by the same transaction as the mutation, not by the client.

## 5.5 Migration reconciliation plan

1. Choose 008+010 as the only foundation. Mark v1/001–002 as superseded; do not apply them to a fresh database.
2. On existing v1 data: migrate `employees` serial → UUID, `leave_balances.total_days/used_days` → ledger entries at `days × 8` hours, and normalize status casing.
3. Drop `leave_balances`; replace all reads with ledger sums.
4. Copy `v2/002_profiles.role_id` into `user_roles`; drop `profiles.role_id`.
5. Consolidate notification preferences from v1/003–004 into `user_preferences` (or keep the normalized tables and make the UI call them).
6. Seed `leave_types`, `ticket_categories`, and company holidays per company; do not seed mock people or mock tickets into production.
7. Add the missing RPCs and switch every mock page to them module by module: TimeManagement → Manager approvals/attendance → HR balances/policies/holidays → Tasks → Helpdesk/Support → Dashboard/notifications.

---

## Audit sign-off

- No application files were modified during this audit.
- Findings are based only on code and migrations present in the repository.
- Use [`ui-completion-prompts.md`](./ui-completion-prompts.md) to execute the fixes page by page.
