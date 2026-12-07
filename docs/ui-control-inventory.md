# UI Control Inventory

**Date:** 2026-12-06
**Phase:** P0 — Baseline control inventory and terminology lock
**Companion docs:** [`frontend-ui-audit.md`](./frontend-ui-audit.md) (§§1–4), [`frontend-role-ui-spec.md`](./frontend-role-ui-spec.md) (§§5–7), [`permission-matrix-and-glossary.md`](./permission-matrix-and-glossary.md) (§§1–4), [`ui-completion-prompts.md`](./ui-completion-prompts.md)

This is a frozen baseline of **every visible control** on **every route in `client/src/data/nav.js`**, plus global shell controls and the two non-nav auth routes. It records, per control, one data mode, the backing source, and the permission. It does **not** change routes, permissions, data wiring, schema, or styling.

---

## 1. Conventions

### 1.1 Data modes (one per control)

| Mode | Meaning in this inventory |
|---|---|
| **WIRE** | Backend table/RPC already exists; the control still renders mock data or local state and is a WIRE target. |
| **VERIFY** | Page/control is already real-backed. Keep the data source; fix banners, states, gating, and dead controls only. |
| **PARTIAL** | Some data is real, some has no backend; do not mix fake writes into real data. |
| **DEMO** | No backend exists, but the page keeps clearly labeled local/sample interactions. Changes may live in React state or `localStorage`; they are never presented as saved server-side or shared across roles. |
| **PLANNED** | No backend and no interactive demo. Use only for stubs or genuinely empty states. |

The **Data mode** shown in a page's `DemoBanner` is the page-level mode from this inventory. The banner text also names exactly which content is sample. Real-backed pages (Profile, Employees, Org View, Accounts, Roles & Permissions, Security Audit) do **not** render a `DemoBanner`.

### 1.2 Column meanings

- **Route** — hash route from `nav.js`. Where the internal id differs (workspace routes), both are shown as `internal id` → `#/path`. `#/dashboard` and `#/my-dashboard` are marked *(hidden)* when the nav entry is hidden.
- **Control** — the exact visible label, or a grouped description when several identical controls exist. Shared primitives are abbreviated: **Dismiss** = `DemoBanner` dismiss button; **Close (×)** = `DetailPanel` close button; **row click** = `DataTable` row selection.
- **Backend/RPC** — the real RPC/endpoint in use, or the fixture/local store that actually backs the control. `available, unused` means an RPC exists in `supabase/migrations/010_attendance_leave.sql` but the control does not call it.
- **Permission** — route capability from `nav.js`, plus any extra capability checked in-page (`gated:`). Workspace routes require the workspace entry capability **and** the module capability.
- **Notes** — `real read` / `real write` (confirmed backend), `sample` (fixture), `local` (React state / sessionStorage / localStorage / in-memory context), `dead` (no handler or no-op), `nav` (hash navigation only), `gated:X` (additional capability), `state-only` (changes visible only until reload).

### 1.3 Canonical user-facing terms (locked)

| Canonical term | Use for | Do not use |
|---|---|---|
| **Leave request** | Employee submission, manager approval, fallback inbox, balances/leave lists, FAQs | "time off request", "time off", "Upcoming Time Off" |
| **Attendance correction** | Missed-punch fix requests on Time Management and Attendance Exceptions | "Missed-Punch Correction", "correction request(s)", "Approve correction" |
| **Task** | Task Box and Manager Team Tasks work items | "ticket" for a task; `Urgent` is a task priority, not a ticket priority |
| **Ticket** | Helpdesk and all Support queue items | "task" for a ticket; never conflate `HD-` and `TKT-` displays |
| **Policy** | HR Policies, Policy Administration, policy documents | "article" for a policy (Knowledge Base **article** is a different domain) |

Applied in this phase: `TimeManagement.jsx` "Upcoming Time Off" → "Upcoming holidays" (the list is public holidays), "Missed-Punch Correction" → "Attendance correction", "Submit Correction" → "Submit attendance correction", "Correction requests" → "Attendance corrections"; `ManagerPages.jsx` "Approve correction" → "Approve attendance correction" and "Correction requests" → "Attendance corrections"; `data/helpdesk.js` FAQ now says "leave requests" instead of "time off". Code identifiers were not renamed.

---

## 2. Global controls (present on all routes)

These live in `client/src/layouts/DashboardLayout/DashboardLayout.jsx`, `Workspace/DashboardHome.jsx`, `hooks/appData.hooks.jsx`, and `components/SharedUI.jsx`.

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| all | Sidebar nav links (permission-filtered `NAV_ITEMS`) | VERIFY | `get_access_context` (auth grants), `data/nav.js` registry | per item | Real gating; `nav` only |
| all | Sidebar collapse / expand ("All Apps") | VERIFY | React state | all | UI-only |
| all | Mobile menu open / close; backdrop click | VERIFY | React state | all | UI-only |
| all | Sidebar workspace select | PARTIAL | `sessionStorage['nx:workspace']`, grants from auth | workspace entry codes | Selection is client-side |
| `#/dashboard` | DashboardHome workspace select | PARTIAL | `sessionStorage['nx:workspace']` | `dashboard.read` + workspace entries | Selection is client-side |
| all | Demo role select ("Live auth" + 6 demo roles) | VERIFY | `DEMO_ROLES`, `setDemoRole`, `sessionStorage` | none (DEV only) | `import.meta.env.DEV`; not a product feature |
| all | Global search input + Ctrl/Cmd+K, Enter, Escape | PARTIAL | local filter; people index via `staff_directory` on first focus | `directory.read` for people results | Page results are local |
| all | Search results: Pages / People rows | PARTIAL | `staff_directory` (people) | `directory.read` for people | `nav` to target route |
| all | Notifications bell + unread badge | DEMO | `data/notifications.js` seed via `AppDataContext` | `notification.read` | Seeded in memory; no fetch/subscription |
| all | Mark all read / notification row click | DEMO | `markAllNotificationsRead`, `markNotificationRead` | `notification.read` | `local`, in-memory only |
| all | Notification settings (panel footer link) | DEMO | hash route | `preferences.self` | `nav` to `#/settings` |
| all | DemoBanner **Dismiss** (sample pages only) | DEMO | `sessionStorage['nx:demoBannerDismissed']` | none | One shared session dismiss for all sample pages |
| all | Account menu button / My Profile / Settings / Logout | VERIFY | real Supabase auth + `updateUserProfile` context | `profile.self`, `preferences.self` | Real sign-out; `nav` for menu items |
| all | DetailPanel **Close (×)** | VERIFY | React state | per page | UI-only; shared primitive |
| all | DataTable row click | VERIFY | React state | per page | Only where `onRowClick` is passed |

---

## 3. Shared routes

All routes in `SHARED_ROUTES` (`client/src/data/nav.js` lines 5–17).

### 3.1 `#/dashboard` — Dashboard (rendered as `DashboardHome` child)

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/dashboard` | DemoBanner **Dismiss** | PARTIAL | sessionStorage | none | Sample metrics/requests/tasks/events; identity is live |
| `#/dashboard` | Quick links: Task Box, Profile, Time Management, Employees, Calendar, HR Policies, Helpdesk, Org View | PARTIAL | `data/apps.js` | target route's permission | `nav` only |
| `#/dashboard` | Clock In / Clock Out | PARTIAL | `useClock` local state | `time.self` | `state-only`; no `clock_attendance` call |
| `#/dashboard` | View Policies | PARTIAL | hash route | `policy.read` | `nav` to `#/hr-policies` |
| `#/dashboard` | View All (needs your attention) | PARTIAL | React state | `dashboard.read` | Opens sidebar in view mode |
| `#/dashboard` | Add to list (dots) | PARTIAL | React state | `dashboard.read` | Opens sidebar in add mode |
| `#/dashboard` | Request tiles: Apply Leave, Raise Helpdesk Issue | PARTIAL | `data/requests.js` | `time.self` / `ticket.self` | `nav` to a real route |
| `#/dashboard` | Request tiles: Initiate Flow, Request Letter, Request Feedback, Create Advance | DEMO | none | `dashboard.read` | `dead` — no route, form, table, or handler |
| `#/dashboard` | Event tabs: Leave, Birthdays, Anniversaries | PARTIAL | `data/calendarEvents.js` | `calendar.read` | `state-only` filter |
| `#/dashboard` | Sidebar Search input (request list) | PARTIAL | local filter | `dashboard.read` | `state-only` |
| `#/dashboard` | Sidebar request rows (view mode) | PARTIAL | `data/requests.js` | `dashboard.read` | No row handler; read-only |
| `#/dashboard` | Sidebar checkboxes (add mode) + count | PARTIAL | React state | `dashboard.read` | `state-only` |
| `#/dashboard` | Sidebar **Cancel** / **Save** (add mode) | PARTIAL | `setUserSelectedIds` (React state) | `dashboard.read` | `Save` is not persisted |
| `#/dashboard` | Sidebar close X / backdrop | PARTIAL | React state | `dashboard.read` | UI-only |

### 3.2 `#/my-dashboard` — My Dashboard *(hidden)*

Same component as `#/dashboard`; every control above is inherited unchanged (DemoBanner, quick links, clock, View Policies, View All, Add to list, all ten request tiles, event tabs, and the request sidebar). Extra note: hidden nav entry, `dashboard.read`; the role spec's "distinct compact employee home" decision is still open.

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/my-dashboard` | Entire Dashboard control set | PARTIAL | see §3.1 | `dashboard.read` | Alias of `#/dashboard`; no separate controls |

### 3.3 `#/task-box` — Task Box

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/task-box` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Tasks are sample; no backend |
| `#/task-box` | **Create** | DEMO | `AppDataContext.addTask` | `task.self` | `state-only` in-memory |
| `#/task-box` | Tabs: Assigned to Me / Raised by Me | DEMO | React state | `task.self` | `state-only` filter |
| `#/task-box` | Priority tabs: All / High / Med / Low | DEMO | React state | `task.self` | `state-only`; create offers `Urgent`, filter does not |
| `#/task-box` | Task cards (click / Enter) | DEMO | `data/tasks.js` + context | `task.self` | Selects task; detail pane is read-only |
| `#/task-box` | Create Task modal — Title | DEMO | React state | `task.self` | `sample` form |
| `#/task-box` | Issue Type select: Task / Bug / Question / Feature | DEMO | React state | `task.self` | Task vocabulary, never Ticket |
| `#/task-box` | Priority radios: Urgent / High / Medium / Low | DEMO | React state | `task.self` | Task priorities only |
| `#/task-box` | Description textarea | DEMO | React state | `task.self` | `sample` form |
| `#/task-box` | Assignee / Reporter selects | DEMO | `data/people.js` | `task.self` | Mock roster |
| `#/task-box` | Labels input, suggestions, Create, remove X | DEMO | React state | `task.self` | `state-only` |
| `#/task-box` | Due Date input | DEMO | React state | `task.self` | Required for Urgent |
| `#/task-box` | Attachments file input | DEMO | React state | `task.self` | `state-only`; no upload |
| `#/task-box` | **Cancel** / **Create Task** | DEMO | `addTask` | `task.self` | `state-only`; lost on reload |

### 3.4 `#/profile` — Profile

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/profile` | **Edit display name** | VERIFY | local edit state | `profile.self` | Toggles form; no separate cancel |
| `#/profile` | First name / Last name inputs | VERIFY | `my_staff_record` (read) | `profile.self` | Self-editable fields only |
| `#/profile` | **Save display name** | VERIFY | `updateUserProfile` → `PUT /api/protected/profiles/:userId` | `profile.self` | **real write** to `profiles` |
| `#/profile` | Employment details / Portal roles | VERIFY | `my_staff_record`, `get_access_context` | `profile.self` | Real, read-only; no DemoBanner |

### 3.5 `#/time-management` — Time management

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/time-management` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Clock/attendance/balances/leave are sample |
| `#/time-management` | Clock In / Clock Out | WIRE | `useClock` + local `punches` | `time.self` | `clock_attendance` available, unused; `state-only` |
| `#/time-management` | Quick stats / balance cards / week-month charts | WIRE | `data/timeManagement.js` | `time.self` | `sample`; `my_leave_balances`, `my_attendance` available, unused |
| `#/time-management` | **New Request** / empty-state **Create Request** | WIRE | React sidebar state | `time.self` | Opens leave sidebar |
| `#/time-management` | Week / Month toggle | WIRE | React state | `time.self` | `state-only` |
| `#/time-management` | Balance card **Apply** | WIRE | React sidebar state | `time.self` | Preselects leave type |
| `#/time-management` | Holidays **View All / Show Less** | WIRE | `data/timeManagement.js` ← `PH_HOLIDAYS` | `time.self` | `sample` public holidays |
| `#/time-management` | Leave sidebar — backdrop / X / **Cancel** | WIRE | React state | `time.self` | UI-only close |
| `#/time-management` | Leave Type select | WIRE | `data/timeManagement.js` | `time.self` | `sample` catalog; `leave_catalog` available, unused |
| `#/time-management` | Recipient search, chips, remove X | WIRE | `RECIPIENTS` mock | `time.self` | Arbitrary recipients; SQL uses manager/fallback only |
| `#/time-management` | Date From / Date To inputs | WIRE | React state | `time.self` | `sample` form |
| `#/time-management` | Reason select / Message textarea | WIRE | `LEAVE_REASONS` mock | `time.self` | `sample` form |
| `#/time-management` | Attachment drop zone / file remove | WIRE | React state (filename only) | `time.self` | No storage upload; `add_leave_attachment` available, unused |
| `#/time-management` | **Submit Request** | WIRE | `AppDataContext.addLeaveRequest` | `time.self` | `state-only`; `create_leave_request` available, unused |
| `#/time-management` | Pending request rows | WIRE | `AppDataContext.leaveRequests` | `time.self` | Read-only; only this page reads them |
| `#/time-management` | Correction form: Date, Punch Type, Time, Reason | WIRE | React state | `time.self` | Attendance correction vocabulary |
| `#/time-management` | **Submit attendance correction** | WIRE | local `corrections` array | `time.self` | `state-only`; `request_attendance_correction` available, unused |
| `#/time-management` | Attendance history table | WIRE | `ATTENDANCE_WEEK/MONTH` mock | `time.self` | `sample`; read-only |

### 3.6 `#/employees` — Employees directory

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/employees` | Search input ("Search by name or position") | VERIFY | `staff_directory` result set, local filter | `directory.read` | Real data, `state-only` filter |
| `#/employees` | Unit chips (All + departments) | VERIFY | `staff_directory` result set | `directory.read` | `state-only` filter |
| `#/employees` | **Clear filters** | VERIFY | React state | `directory.read` | Resets local filters |
| `#/employees` | Email `mailto:` links | VERIFY | directory work field | `directory.read` | External mail action |
| `#/employees` | Employee cards / Lead badge | VERIFY | `staff_directory` | `directory.read` | Real read-only; no detail route or DemoBanner |
| `#/employees` | Error state text | VERIFY | `getDirectory` error path | `directory.read` | Missing refresh control (state gap, logged in audit) |

### 3.7 `#/calendar` — Calendar

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/calendar` | DemoBanner **Dismiss** | PARTIAL | sessionStorage | none | Holidays/leave/birthdays are sample |
| `#/calendar` | **Today** | PARTIAL | React state | `calendar.read` | Resets local year/month |
| `#/calendar` | Previous / Next month chevrons | PARTIAL | React state | `calendar.read` | `state-only` |
| `#/calendar` | Filter button + options: View All, All Leave, My Team Leave, My Leave, Pending Leave, Birthdays, Anniversaries | PARTIAL | `data/calendarEvents.js` | `calendar.read` | `state-only`; no `team_leave_calendar` call |
| `#/calendar` | Day cells / event chips / "+N more" | PARTIAL | `data/calendarEvents.js` | `calendar.read` | Non-interactive (tooltips only) |

### 3.8 `#/hr-policies` — HR Policies

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/hr-policies` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Policies and acknowledgment badges are sample |
| `#/hr-policies` | Search policies + Clear search X | DEMO | `data/policies.js` | `policy.read` | `state-only` filter |
| `#/hr-policies` | Category chips: All, Code of Conduct, Leave & Attendance, Compensation & Benefits, IT & Security, Health & Safety, Remote Work | DEMO | `data/policies.js` | `policy.read` | `state-only` filter |
| `#/hr-policies` | **Clear filters** | DEMO | React state | `policy.read` | Resets local filters |
| `#/hr-policies` | Policy rows / Acknowledgement required badge | DEMO | `data/policies.js` | `policy.read` | Read-only; no detail, download, or acknowledge action |

### 3.9 `#/helpdesk` — Helpdesk

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/helpdesk` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Tickets and FAQs are sample |
| `#/helpdesk` | **New Ticket** | DEMO | React state | `ticket.self` | Toggles form |
| `#/helpdesk` | Subject / Category / Priority / Description inputs | DEMO | React state | `ticket.self` | Description is discarded on submit |
| `#/helpdesk` | **Cancel** / **Submit Ticket** | DEMO | local `tickets` array | `ticket.self` | `state-only`; no ticket table/RPC |
| `#/helpdesk` | Ticket rows | DEMO | `data/helpdesk.js` | `ticket.self` | No row click/detail/status change |
| `#/helpdesk` | FAQ accordion (6 questions) | DEMO | `data/helpdesk.js` | `ticket.self` | `state-only`; content now uses "leave requests" |

### 3.10 `#/org-view` — Org View

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/org-view` | **Export** | VERIFY | `window.print()` | `org.read` | Browser print; no backend |
| `#/org-view` | Search input / **Clear** | VERIFY | `staff_directory` result set | `org.read` | `state-only` dimming of tree/list |
| `#/org-view` | View buttons: Org chart / Tree / List | VERIFY | `OrgChartView` local state | `org.read` | UI-only |
| `#/org-view` | Tree node expand / collapse | VERIFY | `OrgChartView` local state | `org.read` | UI-only |
| `#/org-view` | Email `mailto:` links (List view) | VERIFY | directory work field | `org.read` | External mail action |
| `#/org-view` | Org chart nodes / stat cards | VERIFY | `staff_directory` → `staffTree`, `getOrgStats` | `org.read` | Real read-only; no DemoBanner |

### 3.11 `#/settings` — Settings *(hidden)*

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/settings` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Preferences are browser-local only |
| `#/settings` | Tabs: Notifications / Preferences | DEMO | React state | `preferences.self` | `state-only` |
| `#/settings` | Channel toggles (Email / Email CC / Mobile / Bell per event) | DEMO | `localStorage['nx:prefs:notifications']` | `preferences.self` | No backend; `Saved` toast is local |
| `#/settings` | Date format / Time format / Timezone selects | DEMO | `localStorage['nx:prefs:datetime']` | `preferences.self` | No backend; preference tables exist in v1 schema only |

---

## 4. System Administration workspace

Routes require `admin.workspace` **and** the module capability.

### 4.1 `admin/accounts` → `#/accounts`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/accounts` | **Retry loading** | VERIFY | `staffRpc('staff_administration')` | `account.read` | Real re-fetch on error |
| `#/accounts` | Account table rows | VERIFY | `staff_administration` | `account.read` | Real read; no row click |
| `#/accounts` | **Send invitation** / **Resend invitation** | VERIFY | Express `POST /api/protected/invitations/:staffId/send` | `account.read`, gated:`account.invite` | **real write** |
| `#/accounts` | **Suspend** / **Restore access** / **Deactivate** | VERIFY | `staffRpc('set_staff_access')` | `account.read`, gated:`account.deactivate` | **real write** after reason + confirm |
| `#/accounts` | Reason textarea / **Confirm access change** / **Cancel** | VERIFY | RPC vs local state | `account.deactivate` | Reason required (3–500 chars) |

### 4.2 `admin/roles` → `#/roles-permissions`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/roles-permissions` | "System Administration" link | VERIFY | hash route | `role.assign` | `nav` to `#/dashboard` |
| `#/roles-permissions` | **Retry** | VERIFY | `getRoleAdministration()` | `role.assign` | Real re-fetch |
| `#/roles-permissions` | **Edit roles** | VERIFY | `getRoleAdministration` | `role.assign`, gated:`role.assign` | Opens local edit form |
| `#/roles-permissions` | Role checkboxes | VERIFY | local selection | `role.assign` | Empty selection warns about lockout |
| `#/roles-permissions` | Reason for change textarea | VERIFY | local state | `role.assign` | Required (3–500 chars) |
| `#/roles-permissions` | **Save role assignments** / **Cancel** | VERIFY | `setUserRoles()` | `role.assign` | **real write**, audited |
| `#/roles-permissions` | "Permissions by role" disclosure | VERIFY | `getRoleAdministration` | `role.assign` | Read-only capability codes |

### 4.3 `admin/organization` → `#/organization-configuration`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/organization-configuration` | DemoBanner **Dismiss** | PARTIAL | sessionStorage | none | Departments are sample |
| `#/organization-configuration` | Department row click / DetailPanel Close | PARTIAL | `DEPARTMENTS` fixture | `org.configure` | Read-only local panel |
| `#/organization-configuration` | Name / Parent inputs | PARTIAL | uncontrolled inputs | `org.configure` | Edits never read |
| `#/organization-configuration` | **Save (local)** | PARTIAL | `setSelected(null)` | `org.configure` | `dead` — no persist, even locally |

### 4.4 `admin/feature-flags` → `#/feature-flags`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/feature-flags` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Flags are sample |
| `#/feature-flags` | **Toggle** per flag row | DEMO | local `flags` state | `feature_flag.manage` | `state-only`; nothing consumes flags |

### 4.5 `admin/integrations` → `#/integrations`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/integrations` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Cards are placeholders |
| `#/integrations` | Integration row click / DetailPanel Close | DEMO | `INTEGRATIONS` fixture | `integration.manage` | No connect/configure actions |

### 4.6 `admin/audit` → `#/security-audit`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/security-audit` | "System Administration" link | VERIFY | hash route | `audit.read_security` | `nav` to `#/dashboard` |
| `#/security-audit` | **Retry** | VERIFY | `getAccessAudit()` + `staffRpc('get_staff_audit')` | `audit.read_security` | Real re-fetch |
| `#/security-audit` | Audit list (actor, action, reason, timestamp) | VERIFY | role + staff audit RPCs | `audit.read_security` | **real read**, read-only; no DemoBanner |

### 4.7 `admin/health` → `#/system-health`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/system-health` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Only control on the page |
| `#/system-health` | Health cards / Jobs table | DEMO | `HEALTH_CARDS`, `JOBS` fixtures | `system.health` | No live checks; read-only |

### 4.8 `admin/fallback-approvals` → `#/fallback-leave-approvals`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/fallback-leave-approvals` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Requests and decisions are sample |
| `#/fallback-leave-approvals` | Request row click / DetailPanel Close | WIRE | `FALLBACK_REQUESTS` fixture | `leave.approve_fallback` | Local selection |
| `#/fallback-leave-approvals` | **Approve** / **Reject** | WIRE | local `items` state | `leave.approve_fallback` | `state-only`; `decide_leave_request` available, unused; `set_fallback_leave_approver` never called |

---

## 5. HR Administration workspace

Routes require `hr.workspace` **and** the module capability.

### 5.1 `hr/employees` → `#/people-administration`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/people-administration` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Employee rows are sample |
| `#/people-administration` | Search people / Department select | WIRE | `EMPLOYEES` fixture | `employee.read_private` | `state-only` filters |
| `#/people-administration` | Employee row click / DetailPanel Close | WIRE | `EMPLOYEES` fixture | `employee.read_private` | Read-only; HR-only field marker |
| `#/people-administration` | Headcount / Onboarding / Offboarding cards | WIRE | derived from `EMPLOYEES` | `employee.read_private` | Sample figures |

### 5.2 `hr/employee-records` → `#/employee-records`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/employee-records` | DemoBanner **Dismiss** | PARTIAL | sessionStorage | none | Records/document/audit tabs are sample |
| `#/employee-records` | Employee select | PARTIAL | `EMPLOYEES` fixture | `employee.read_private` | `state-only` |
| `#/employee-records` | Tabs: identity / employment / documents / audit | PARTIAL | React state | `employee.read_private` | `state-only` |
| `#/employee-records` | **Edit employment (HR)** | PARTIAL | none | `employee.read_private`, gated:`employee.update_employment` | `dead` — no handler |

### 5.3 `hr/attendance` → `#/attendance-administration`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/attendance-administration` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Attendance rows are sample |
| `#/attendance-administration` | Employee select / Date input | WIRE | `ATTENDANCE` fixture | `attendance.read_hr` | `state-only` filters |
| `#/attendance-administration` | Attendance table | WIRE | `ATTENDANCE` fixture | `attendance.read_hr` | Read-only; `team_attendance` available, unused |

### 5.4 `hr/lifecycle` → `#/employee-lifecycle`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/employee-lifecycle` | DemoBanner **Dismiss** | PARTIAL | sessionStorage | none | Pipeline cards are sample |
| `#/employee-lifecycle` | **Move to Onboarding / Active / Offboarding** per card | PARTIAL | local `items` state | `employee.update_employment` | `state-only`; no `set_staff_access` call |
| `#/employee-lifecycle` | Invite affordance note | PARTIAL | text only | `account.invite` | No invite button rendered |

### 5.5 `hr/leave-policies` → `#/leave-policies`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/leave-policies` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Leave types are sample; hours only |
| `#/leave-policies` | Leave type table | WIRE | `LEAVE_TYPES` fixture | `leave.policy.manage` | Read-only; `leave_catalog` available, unused |
| `#/leave-policies` | Effective date / Accrual inputs | WIRE | uncontrolled inputs | `leave.policy.manage` | `dead` — no onChange |
| `#/leave-policies` | Cap input / Allow negative checkbox | WIRE | React state | `leave.policy.manage` | `state-only`; no Save button |

### 5.6 `hr/leave-adjustments` → `#/leave-adjustments`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/leave-adjustments` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Ledger is sample |
| `#/leave-adjustments` | Employee / Leave type selects | WIRE | `EMPLOYEES`, `LEAVE_TYPES` fixtures | `leave.adjust` | Form inputs |
| `#/leave-adjustments` | Signed hours / Reason inputs | WIRE | React state | `leave.adjust` | Reason visually required |
| `#/leave-adjustments` | **Submit Adjustment** | WIRE | local `ledger` prepend | `leave.adjust` | `state-only`; `adjust_leave_balance` available, unused; "before" is invented |
| `#/leave-adjustments` | Ledger table | WIRE | `LEDGER` fixture | `leave.adjust` | Read-only |

### 5.7 `hr/holidays` → `#/holiday-administration`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/holiday-administration` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Holidays are sample |
| `#/holiday-administration` | **Add Holiday** | WIRE | React `showForm` | `holiday.manage` | Toggles form |
| `#/holiday-administration` | Year select | WIRE | `HOLIDAYS` fixture | `holiday.manage` | `state-only` filter |
| `#/holiday-administration` | Date / Name / Paid inputs | WIRE | uncontrolled inputs | `holiday.manage` | Values never read |
| `#/holiday-administration` | **Save** | WIRE | none | `holiday.manage` | `dead` — no handler; `save_holiday` available, unused |
| `#/holiday-administration` | Holiday table | WIRE | `HOLIDAYS` fixture | `holiday.manage` | Read-only; no edit/delete |

### 5.8 `hr/policies` → `#/policy-administration`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/policy-administration` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Policies/acknowledgment counts are sample |
| `#/policy-administration` | Policy table | DEMO | `POLICIES` fixture | `policy.publish` | Read-only |
| `#/policy-administration` | **Publish** | DEMO | `setItems(prev => prev)` | `policy.publish` | `dead` — identity update, no change |
| `#/policy-administration` | **Archive** | DEMO | none | `policy.publish` | `dead` — no handler |

### 5.9 `hr/requests` → `#/people-requests`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/people-requests` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Rows are sample |
| `#/people-requests` | Request table | DEMO | `HR_REQUESTS` fixture | `hr.request.read` | Read-only; labeled "Planned — no workflow backend" |
| `#/people-requests` | Filter / open detail / assign / approve | DEMO | none | `hr.request.read` | Absent — no actions to inventory |

### 5.10 `hr/reports` → `#/people-reports`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/people-reports` | DemoBanner **Dismiss** | PARTIAL | sessionStorage | none | Figures are sample/derived |
| `#/people-reports` | Headcount / Turnover / Leave Hours cards | PARTIAL | `EMPLOYEES` + hardcoded values | `hr.report.read` | Sample figures |
| `#/people-reports` | Headcount by Department table | PARTIAL | derived from `EMPLOYEES` | `hr.report.read` | Read-only; no filter/export |

---

## 6. Manager workspace

Routes require `manager.workspace` **and** the module capability.

### 6.1 `manager/team` → `#/team`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/team` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Roster/status are sample |
| `#/team` | Search team | WIRE | `TEAM` fixture | `team.read` | `state-only` filter; not `staff_directory` |
| `#/team` | Roster row click / DetailPanel Close | WIRE | `TEAM` fixture | `team.read` | Read-only detail |
| `#/team` | Present / On Leave / Exceptions cards | WIRE | derived from `TEAM` | `team.read` | Sample figures; `team_attendance` available, unused |

### 6.2 `manager/calendar` → `#/team-calendar`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/team-calendar` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Leave rows are sample |
| `#/team-calendar` | Employee select | WIRE | `TEAM_LEAVE_EVENTS` fixture | `team.read` | `state-only` filter |
| `#/team-calendar` | Leave table | WIRE | `TEAM_LEAVE_EVENTS` fixture | `team.read` | Read-only; `team_leave_calendar` available, unused |

### 6.3 `manager/leave-approvals` → `#/leave-approvals`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/leave-approvals` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Requests/decisions are sample |
| `#/leave-approvals` | Pending request row click / DetailPanel Close | WIRE | `INITIAL_APPROVALS` fixture | `leave.approve` | Read-only detail |
| `#/leave-approvals` | Rejection reason textarea | WIRE | React state | `leave.approve` | Value discarded; never sent or stored |
| `#/leave-approvals` | **Approve** / **Reject** | WIRE | local `items` status | `leave.approve` | `state-only`; `decide_leave_request` available, unused |
| `#/leave-approvals` | History table | WIRE | `INITIAL_APPROVALS` fixture | `leave.approve` | Read-only |

### 6.4 `manager/attendance-exceptions` → `#/attendance-exceptions`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/attendance-exceptions` | DemoBanner **Dismiss** | WIRE | sessionStorage | none | Exceptions and corrections are sample |
| `#/attendance-exceptions` | Exception row click / DetailPanel Close | WIRE | `INITIAL_EXCEPTIONS` fixture | `attendance.review` | Read-only detail |
| `#/attendance-exceptions` | **Approve attendance correction** | WIRE | local `resolve(..., 'resolved')` | `attendance.review` | `state-only`; `review_attendance_correction` available, unused |
| `#/attendance-exceptions` | **Reject** | WIRE | same handler as Approve | `attendance.review` | Indistinguishable from approve; no rejection reason |
| `#/attendance-exceptions` | Attendance corrections table | WIRE | `INITIAL_CORRECTIONS` fixture | `attendance.review` | No row click; cannot be reviewed |

### 6.5 `manager/tasks` → `#/team-tasks`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/team-tasks` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Tasks are sample; no backend |
| `#/team-tasks` | Assignee filter select | DEMO | `INITIAL_TEAM_TASKS` fixture | `task.assign_team` | `state-only` filter |
| `#/team-tasks` | Target assignee select | DEMO | `TEAM` fixture | `task.assign_team` | `state-only` |
| `#/team-tasks` | **Reassign tt1 / tt2 / tt3** | DEMO | local `tasks` state | `task.assign_team` | `state-only`; lost on reload |

### 6.6 `manager/reports` → `#/team-reports`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/team-reports` | DemoBanner **Dismiss** | PARTIAL | sessionStorage | none | Figures are sample/derived |
| `#/team-reports` | **Export** | PARTIAL | none | `team.report.read` | `dead` — no handler, no file |
| `#/team-reports` | This week / This month select | PARTIAL | React state | `team.report.read` | `state-only`; figures do not change |
| `#/team-reports` | Attendance Rate / Leave Hours / Task Completion cards | PARTIAL | derived + hardcoded | `team.report.read` | Sample figures |

---

## 7. Support Operations workspace

Routes require `support.workspace` **and** the module capability. Ticket controls use **Ticket** vocabulary (never Task).

### 7.1 `support/queues` → `#/queues`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/queues` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Tickets/SLA figures are sample |
| `#/queues` | Search tickets | DEMO | `QUEUE_TICKETS` fixture | `ticket.triage` | `state-only` filter |
| `#/queues` | Ticket row click / DetailPanel Close | DEMO | `QUEUE_TICKETS` fixture | `ticket.triage` | Local detail panel |
| `#/queues` | **Assign to me** | DEMO | none | `ticket.triage` | `dead` — no handler |
| `#/queues` | Open Tickets / Unassigned / Urgent cards | DEMO | derived from fixture | `ticket.triage` | Sample figures; no SLA computation |

### 7.2 `support/my-tickets` → `#/assigned-tickets`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/assigned-tickets` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Tickets/status are sample |
| `#/assigned-tickets` | Ticket row click / DetailPanel Close | DEMO | `MY_TICKETS` fixture | `ticket.assigned` | Local detail panel |
| `#/assigned-tickets` | Internal note textarea | DEMO | uncontrolled input | `ticket.assigned` | Never read or saved |
| `#/assigned-tickets` | **Update Status** | DEMO | none | `ticket.assigned` | `dead` — no handler |

### 7.3 `support/escalations` → `#/escalations`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/escalations` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Only control on the page |
| `#/escalations` | Escalation table / At Risk / Breached cards | DEMO | `ESCALATIONS` fixture | `ticket.escalate` | Read-only; no escalate action |

### 7.4 `support/knowledge-base` → `#/knowledge-base`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/knowledge-base` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Articles are sample |
| `#/knowledge-base` | Search articles | DEMO | `ARTICLES` fixture | `knowledge.read` | `state-only` filter |
| `#/knowledge-base` | Article table | DEMO | `ARTICLES` fixture | `knowledge.read` | No row click/detail |
| `#/knowledge-base` | **Edit article** | DEMO | none | `knowledge.read`, gated:`knowledge.manage` | `dead` — no handler, no editor |

### 7.5 `support/reports` → `#/queue-analytics`

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/queue-analytics` | DemoBanner **Dismiss** | DEMO | sessionStorage | none | Only control on the page |
| `#/queue-analytics` | Open Tickets / Avg First Response / SLA Met cards + Queue table | DEMO | hardcoded values | `queue.report.read` | Read-only; no date filter despite spec |

---

## 8. Non-nav real routes and fallback

Not entries in `nav.js`, but real routes rendered by `App.jsx`.

| Route | Control | Data mode | Backend/RPC | Permission | Notes |
|---|---|---|---|---|---|
| `#/login` | Email / Password inputs | VERIFY | Supabase Auth `signIn` | public | Real auth |
| `#/login` | Forgot? link | VERIFY | `mailto:` | public | External mail action |
| `#/login` | **Log In** | VERIFY | Supabase Auth `signIn` | public | **real write** (session) |
| `#/accept-invitation` | Back to sign in link | VERIFY | hash route | public | `nav` |
| `#/accept-invitation` | New password input / confirm checkbox | VERIFY | local form | public | Required, min 12 chars |
| `#/accept-invitation` | **Complete account setup** | VERIFY | `supabase.auth.updateUser` + `staffRpc('accept_staff_invitation')` | public | **real writes** |
| `#/accept-invitation` | **Sign out** | VERIFY | Supabase Auth `signOut` | public | Real |
| any unmapped route | `PageStub` (no controls) | PLANNED | none | route capability | Text states "Data mode: PLANNED — no workflow backend. This page is coming soon." |

---

## 9. Coverage summary

- **40 nav routes** inventoried: 11 shared + 8 Admin + 10 HR + 6 Manager + 5 Support modules. Hidden routes (`my-dashboard`, `settings` and all workspace modules) are included.
- **3 non-nav real routes / fallback** added: `#/login`, `#/accept-invitation`, `PageStub`.
- **Global controls** inventoried once in §2 because they are present on all routes.
- **Page-level data modes** across the 40 nav routes: VERIFY 6 (Profile, Employees, Org View, Accounts, Roles & Permissions, Security Audit), WIRE 11, PARTIAL 8, DEMO 15. The two non-nav auth routes are VERIFY; `PageStub` is PLANNED.
- **Banner policy applied:** no `DemoBanner` on Profile, Employees, Org View, Accounts, Roles & Permissions, or Security Audit. Every remaining sample page shows `Data mode: DEMO — sample data` plus a page-specific note saying changes are not saved or shared; the notification panel carries its own DEMO note.
- **Out of scope, unchanged:** route definitions, permission codes, data wiring, SQL/migrations, styling. Dead controls are *documented*, not rewired; fixing them belongs to the page cards (§`ui-completion-prompts.md` S/M/H/U/A series).

---

## 10. Backend readiness verification (D0 check — 2026-12-06)

Verified against the live Supabase project OpenAPI spec (27 tables, 53 RPCs):

| Migration / Domain | RPC / Endpoint | Status in Target DB | Used by Prompts |
|---|---|---|---|
| `008_identity_foundation.sql` | `staff_directory` | **PRESENT** | S05, S09, M01 |
| `008_identity_foundation.sql` | `staff_administration` | **PRESENT** | H01, H10, A01, A03 |
| `008_identity_foundation.sql` | `my_staff_record` | **PRESENT** | S02 |
| `008_identity_foundation.sql` | `get_access_context` | **PRESENT** | Shell, P3, S11 |
| `006_rbac.sql` / `007` | `get_access_audit`, `get_staff_audit` | **PRESENT** | A06 |
| `006_rbac.sql` | `set_staff_access` | **PRESENT** | A01, H04 |
| `006_rbac.sql` | `create_department` | **PRESENT** | A03 |
| `010_attendance_leave.sql` | `leave_catalog` | **PRESENT** | S01, S03, S06, H05, H07 |
| `010_attendance_leave.sql` | `my_leave_balances` | **PRESENT** | S01, S03 |
| `010_attendance_leave.sql` | `employee_leave_balances` | **PRESENT** | H02, H06 |
| `010_attendance_leave.sql` | `my_leave_requests` | **PRESENT** | S01, S03 |
| `010_attendance_leave.sql` | `staff_leave_requests` | **PRESENT** | H02 |
| `010_attendance_leave.sql` | `create_leave_request` | **PRESENT** | S03 |
| `010_attendance_leave.sql` | `cancel_leave_request` | **PRESENT** | S03 |
| `010_attendance_leave.sql` | `pending_leave_approvals` | **PRESENT** | S01, M01, M03, A08 |
| `010_attendance_leave.sql` | `decide_leave_request` | **PRESENT** | M03, A08 |
| `010_attendance_leave.sql` | `my_attendance` | **PRESENT** | S01, S03, S06 |
| `010_attendance_leave.sql` | `clock_attendance` | **PRESENT** | S01, S03 |
| `010_attendance_leave.sql` | `team_attendance` | **PRESENT** | S01, M01, M04, H03, H10 |
| `010_attendance_leave.sql` | `team_leave_calendar` | **PRESENT** | S01, S06, M02, H10 |
| `010_attendance_leave.sql` | `request_attendance_correction` | **PRESENT** | S03 |
| `010_attendance_leave.sql` | `review_attendance_correction` | **PRESENT** | M04 |
| `010_attendance_leave.sql` | `add_leave_attachment` | **PRESENT** | S03 |
| `010_attendance_leave.sql` | `adjust_leave_balance` | **PRESENT** | H06 |
| `010_attendance_leave.sql` | `save_leave_type` | **PRESENT** | H05 |
| `010_attendance_leave.sql` | `save_leave_policy` | **PRESENT** | H05 |
| `010_attendance_leave.sql` | `save_holiday` | **PRESENT** | H07 |
| `010_attendance_leave.sql` | `save_shift` | **PRESENT** | (available) |
| `010_attendance_leave.sql` | `assign_shift` | **PRESENT** | (available) |
| `010_attendance_leave.sql` | `set_fallback_leave_approver` | **PRESENT** | A08 |

**Outcome:** Every RPC required for all 11 WIRE pages and 8 PARTIAL pages is **confirmed deployed and live**. There are zero missing RPC blockers. All remaining unbacked pages (tasks, tickets, policies, preferences, feature flags, integrations, health) correctly operate in **DEMO** mode with labeled client-side interactions.
