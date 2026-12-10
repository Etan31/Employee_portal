# UI Control Inventory

**Baseline date:** 2026-12-07 (F01). **Method:** source inspection; no database or browser workflow verification.

This replaces the 2026-12-06 inventory. It records current code separately from the approved future demo contract. It does not certify deployed RPCs, backend security, successful network requests, accessibility, or completed cross-role flows. No application behavior changes are part of F01.

Read with [the frontend completion cards](./frontend-first-ui-completion-prompts.md), [role UI specification](./frontend-role-ui-spec.md), and [permission glossary](./permission-matrix-and-glossary.md). The [older audit](./frontend-ui-audit.md) is historical: its banner, Accounts editor, route, and workflow claims must not override this baseline. `docs/ui-completion-prompts.md`, linked by that audit, is absent in this checkout.

## 1. Evidence and terminology

Paths below are repository-relative. A section's **Source** applies to every control in its table; symbols identify the relevant implementation. Registry permissions come from `client/src/data/nav.js`, routing from `client/src/App.jsx`, and authorization from `client/src/utils/access.js` and `client/src/components/ProtectedRoute/ProtectedRoute.jsx`.

Current data descriptions:

- **Live call:** the frontend invokes a Supabase/API adapter. This is source evidence, not proof of deployment or success. Existing calls are not bypassed by the demo role selector.
- **Fixture:** static module or inline constant; used even with live authentication.
- **Local:** component state, lost on unmount. **Provider:** in-memory `AppDataProvider` state, retained across page navigation but lost on refresh or provider remount.
- **Session:** `sessionStorage`, same-tab refresh persistence. **Browser:** `localStorage`, outlives a tab and is not scoped to a user here.
- **No-op:** a displayed control has no handler, discards fields, or performs an identity update. An uncontrolled input can accept typing without an `onChange`; the problem is that no operation consumes its value.

`WIRE`, `PARTIAL`, `PLANNED` below are **literal current banner props**, not readiness findings. No page passes `mode="DEMO"` or `mode="VERIFY"`. A `PARTIAL` banner does not prove that any page data is live. Canonical domain terms remain leave request, attendance correction, task, ticket, and policy; current priority/status inconsistencies are documented rather than silently normalized.

### Corrections to the historical baseline

| Historical claim | Current evidence |
|---|---|
| Every sample page says DEMO | Current props are WIRE/PARTIAL/PLANNED; see route manifest. `SharedUI.jsx` interpolates the prop verbatim. |
| Profile, Employees and Org View show an inaccurate sample banner | None renders `DemoBanner`; neither do Accounts, Roles, Security Audit, auth pages or workspace landing pages. |
| Admin Accounts is the real HR employee editor | `App.jsx` mounts `<StaffAdministration accounts />`; `StaffAdministration.jsx` computes `hr = !accounts && permissions.includes('employee.update_employment')`. HR editing is unreachable at this route, even for a multi-role account. |
| HR People Directory points to a working Accounts employment editor | Its WIRE banner still makes that claim, but the branch above disproves it. The inaccurate application copy is recorded, not changed in F01. |
| Profile writes through Express PUT | `api/auth.api.js:updateUserProfile` directly calls `supabase.from('profiles').update(...).eq('id', userId).select(...).single()`. |
| Any unknown URL renders PageStub | Unknown URLs render `NotFound` after auth. PageStub is only a registered route's missing-component fallback; all 40 current entries have implementations. |
| Dashboard and My Dashboard are identical routes | `#/dashboard` chooses a workspace landing or employee dashboard; `#/my-dashboard` always mounts the employee Dashboard. |
| Notification bell and profile menu links are capability-hidden | They render without per-control checks. Destination routes still enforce capabilities. |
| Employee Records Edit is gated by employee.update_employment | The button is unconditional inside the employment tab and has no handler; only the route checks employee.read_private plus hr.workspace. |
| Calendar has event detail; policies have detail/accordion; Org has zoom/pan | These controls are absent. Calendar chips/+N are inert; policies are read-only rows; Org offers chart/tree/list and tree collapse. |
| Task status editing, Support watch control/status dropdown exist | Absent. Task details are read-only; assigned ticket panel has note textarea and inert Update Status only. |
| All remaining RPCs are confirmed live; no blockers | F01 makes no database-readiness claims. The former inventory's live verification table is removed from the current baseline. |

## 2. Route and permission manifest

**Source:** `client/src/data/nav.js` (`SHARED_ROUTES`, `WORKSPACES`, `FEATURE_PATHS`, `ROUTES`); `client/src/App.jsx` (`PAGE_COMPONENTS`, `RouteContent`).

There are **40 registered routes: 9 visible primary-nav entries and 31 hidden entries** (My Dashboard, Settings, and 29 workspace modules). Hidden means omitted from primary navigation, not denied. Workspace tools link to hidden modules. Internal IDs such as `admin/accounts` are not URL aliases. Auth routes are separate App branches. There is no notifications route or workspace-root route.

All capabilities in a cell are required, except the explicit dashboard OR. Section numbers point to the control evidence. Banner “none” concerns page content; the global notification panel can still show its own banner.

| Hash route | Internal ID | Hidden | Required capabilities | Mounted component / controls | Banner |
|---|---|---|---|---|---|
| `#/dashboard` | dashboard | no | any of dashboard.read, admin.workspace, hr.workspace, manager.workspace, support.workspace | DashboardHome / Workspace / Dashboard (§4.1) | PARTIAL only in employee view |
| `#/my-dashboard` | my-dashboard | yes | dashboard.read | Dashboard (§4.2) | PARTIAL |
| `#/task-box` | task-box | no | task.self | TaskBox (§4.3) | PLANNED |
| `#/profile` | profile | no | profile.self | Profile (§4.4) | none |
| `#/time-management` | time-management | no | time.self | TimeManagement (§4.5) | WIRE |
| `#/employees` | employees | no | directory.read | Employees (§4.6) | none |
| `#/calendar` | calendar | no | calendar.read | Calendar (§4.7) | PARTIAL |
| `#/hr-policies` | hr-policies | no | policy.read | HRPolicies (§4.8) | PLANNED |
| `#/helpdesk` | helpdesk | no | ticket.self | Helpdesk (§4.9) | PLANNED |
| `#/org-view` | org-view | no | org.read | Organization (§4.10) | none |
| `#/settings` | settings | yes | preferences.self | Settings (§4.11) | PLANNED |
| `#/accounts` | admin/accounts | yes | admin.workspace + account.read | StaffAdministration accounts (§5.1) | none |
| `#/roles-permissions` | admin/roles | yes | admin.workspace + role.assign | RoleAdministration (§5.2) | none |
| `#/organization-configuration` | admin/organization | yes | admin.workspace + org.configure | OrganizationConfig (§5.3) | PARTIAL |
| `#/feature-flags` | admin/feature-flags | yes | admin.workspace + feature_flag.manage | FeatureFlags (§5.4) | PLANNED |
| `#/integrations` | admin/integrations | yes | admin.workspace + integration.manage | Integrations (§5.5) | PLANNED |
| `#/security-audit` | admin/audit | yes | admin.workspace + audit.read_security | AccessAudit (§5.6) | none |
| `#/system-health` | admin/health | yes | admin.workspace + system.health | SystemHealth (§5.7) | PLANNED |
| `#/fallback-leave-approvals` | admin/fallback-approvals | yes | admin.workspace + leave.approve_fallback | FallbackLeaveApprovals (§5.8) | WIRE |
| `#/people-administration` | hr/employees | yes | hr.workspace + employee.read_private | HrPeopleDirectory (§6.1) | WIRE |
| `#/employee-records` | hr/employee-records | yes | hr.workspace + employee.read_private | EmployeeRecords (§6.2) | PARTIAL |
| `#/attendance-administration` | hr/attendance | yes | hr.workspace + attendance.read_hr | HrAttendance (§6.3) | WIRE |
| `#/employee-lifecycle` | hr/lifecycle | yes | hr.workspace + employee.update_employment | EmployeeLifecycle (§6.4) | PARTIAL |
| `#/leave-policies` | hr/leave-policies | yes | hr.workspace + leave.policy.manage | LeavePolicies (§6.5) | WIRE |
| `#/leave-adjustments` | hr/leave-adjustments | yes | hr.workspace + leave.adjust | LeaveAdjustments (§6.6) | WIRE |
| `#/holiday-administration` | hr/holidays | yes | hr.workspace + holiday.manage | HolidayCalendarHr (§6.7) | WIRE |
| `#/policy-administration` | hr/policies | yes | hr.workspace + policy.publish | PolicyAdministration (§6.8) | PLANNED |
| `#/people-requests` | hr/requests | yes | hr.workspace + hr.request.read | HrRequests (§6.9) | PLANNED |
| `#/people-reports` | hr/reports | yes | hr.workspace + hr.report.read | HrReports (§6.10) | PARTIAL |
| `#/team` | manager/team | yes | manager.workspace + team.read | TeamOverview (§7.1) | WIRE |
| `#/team-calendar` | manager/calendar | yes | manager.workspace + team.read | TeamCalendar (§7.2) | WIRE |
| `#/leave-approvals` | manager/leave-approvals | yes | manager.workspace + leave.approve | LeaveApprovals (§7.3) | WIRE |
| `#/attendance-exceptions` | manager/attendance-exceptions | yes | manager.workspace + attendance.review | AttendanceExceptions (§7.4) | WIRE |
| `#/team-tasks` | manager/tasks | yes | manager.workspace + task.assign_team | TeamTasks (§7.5) | PLANNED |
| `#/team-reports` | manager/reports | yes | manager.workspace + team.report.read | TeamReports (§7.6) | PARTIAL |
| `#/queues` | support/queues | yes | support.workspace + ticket.triage | QueueInbox (§8.1) | PLANNED |
| `#/assigned-tickets` | support/my-tickets | yes | support.workspace + ticket.assigned | MyAssignedTickets (§8.2) | PLANNED |
| `#/escalations` | support/escalations | yes | support.workspace + ticket.escalate | SlaEscalations (§8.3) | PLANNED |
| `#/knowledge-base` | support/knowledge-base | yes | support.workspace + knowledge.read | KnowledgeBase (§8.4) | PLANNED |
| `#/queue-analytics` | support/reports | yes | support.workspace + queue.report.read | QueueAnalytics (§8.5) | PLANNED |

**Current preview gaps:** `data/demoAccess.js` gives HR and Multi-role no `attendance.read_hr`, so their HR attendance route is denied. HR's `queue.report.read` alone cannot enter Queue Analytics without `support.workspace`. Likewise employee `knowledge.read` does not grant entry to the Support knowledge route. These are observations, not authorization to change live grants. `#/leave-approvals` does not accept fallback permission; fallback has its own URL.

## 3. Global shell, shared controls and state

### 3.1 Shell control inventory

**Source:** `client/src/layouts/DashboardLayout/DashboardLayout.jsx`; `client/src/hooks/auth.hooks.jsx`; `client/src/data/demoAccess.js`; `client/src/hooks/appData.hooks.jsx`.

The shell exists only inside the protected application, not Login, AcceptInvitation, or standalone auth/crash failures.

| Control / field / counter | Current behavior and source | Desired demo behavior (not implemented by F01) |
|---|---|---|
| Primary navigation links; active indicator | `permittedItems(NAV_ITEMS, permissions)` supplied by App; click changes hash and closes mobile drawer. | Keep route gates and scope-aware links. |
| All Apps collapse/expand; Open menu; Close menu; backdrop | Local booleans; labels remain visible in mobile drawer; media-query listener closes drawer above 900px. Escape handler does not close drawer. | Keyboard/focus-complete drawer; responsive verification in F04. |
| Sidebar Workspace select | Entry-capability-filtered workspaces plus Employee dashboard when dashboard.read; writes nx:workspace then navigates dashboard. Employee-only users still see a selector. Reads storage in render; does not update DashboardHome's local preferred state directly. | Synchronize both selectors; preserve distinct System and HR workspaces. |
| Demo role select: Live auth, Employee, Manager, HR Administrator, Support Agent, System Administrator, Multi-role | DEV only; nx:demoRole session key; replaces auth context using demo-role user IDs. No related employee graph or reset. | Fictional personas, isolated data adapters, session lifetime and manual reset (F02/F03). |
| Search text; Ctrl/Cmd+K; Enter; Escape; outside click | Searches visible permitted sidebar labels (max 4), not every registered route or requests. Focus lazily calls getDirectory when directory.read (max 5 people). Enter uses first page or Employees. Escape/outside clears query. | Include permitted destinations and fictional people; accessible result navigation. |
| Search Page / People results; No matches | Page result navigates its hash. All person results navigate Employees without selected ID/query. Directory failures log only; no loading/error/retry UI, and cached people are not refreshed by mutations. | Preserve selection handoff; visible loading/error/empty states. |
| Notification bell / unread badge; panel | Always rendered, no notification.read check. Badge derives provider unread count; fixture seed in data/notifications.js. | Scope to persona/capability; persistent demo indicator. |
| Mark all read; notification row click | Provider-only read flags; row click does not navigate to an entity. Relative timestamps computed on render. Empty text exists; seed failures appear as empty. | Shared scoped notification records and meaningful handoffs. |
| Notification settings footer | Always rendered; navigates Settings; route may deny preferences.self. | Capability-appropriate control. |
| Account menu button; identity display; My Profile; Settings | Auth profile/user data, local popover; links always rendered; target route gates only. Outside click/Escape close popovers; no focus restoration logic. | Fictional identity in demo and capability-aware menus. |
| Logout | Calls auth signOut -> logoutUser -> Supabase signOut, including while previewing a demo role; failure logs only. Does not clear nx:demoRole. | Demo exit must remain isolated; preserve live sign-out. |
| Brand/logo | Presentational NexusLogo; no brand navigation or persistent demo footer badge. | Preserve identity; F04 adds accurate mode visibility. |

### 3.2 Shared primitives

**Source:** `client/src/components/SharedUI.jsx` (all exports); `client/src/styles/global.css` and page/layout CSS for presentation.

| Primitive | Current behavior / limitation | Desired demo contract |
|---|---|---|
| DemoBanner / Dismiss | Defaults PLANNED; literal `Data mode: {mode} — sample data` plus note. Dismiss writes nx:demoBannerDismissed=1 and hides this instance. New instances read that key; concurrently mounted instances do not subscribe to it. No reset/show-again control. Not conditional on demoRole. | Persistent, accurate isolated-demo indicator, independent of temporary notices. |
| DataTable | Columns render supplied values; rows use id or array index; empty row says No data. Optional row onClick on a non-focusable tr; no sorting, pagination, keyboard row activation or selection semantics. | Stable IDs and accessible selection; do not invent current sorting controls. |
| DetailPanel / Close | Conditional aside, title/aria-label, close button. No Escape, initial focus, focus trap or restore. | Correct panel/dialog behavior for the owning page. |
| ConfirmDialog / Cancel / Confirm | Conditional aria-modal dialog; callbacks only, no validation, title association or focus handling. No routed caller currently uses it. | Accessible reusable confirmations when needed. |
| WorkspaceSwitcher / RoleSwitcher | Controlled select wrappers; no permissions/storage logic within wrappers; shell uses its own selects. No routed usage of these wrappers. | Parent must supply scoped options and persistence. |
| PageHeader / MetricCard / StatusBadge / EmptyState / FilterBar / FormField | Presentational title/action slots, metrics, status text/class, empty copy/action, container and wrapping label/hint. No automatic capability gate, calculation, fetch or error handling. | Owning page provides accurate values, permission and state handling. |

### 3.3 Storage and isolation baseline

**Source:** `App.jsx:ProtectedApplication`, `hooks/auth.hooks.jsx`, `hooks/appData.hooks.jsx`, `hooks/useClock.js`, `pages/Settings/Settings.jsx`, `data/settings.js`.

| State | Current lifetime / consumers | Required future distinction |
|---|---|---|
| notifications, tasks, leaveRequests | AppDataProvider seeded by dynamic imports. App keys provider by user.id; demo persona switch remounts it. Survives ordinary page navigation, not refresh/persona changes. No persistence/reset. | Single demo source, stable entity IDs, session persistence across personas. |
| Seed readiness/errors | ready gates TaskBox only; failure logs and sets ready=true, leaving empty lists. TimeManagement and bell can show initial empties before seeds load; pre-seed mutation can be overwritten. | Distinguish loading, empty and error. |
| Clock/punches/corrections; inline workspace mutations | Per-page state. Dashboard and TimeManagement each instantiate useClock independently. | Shared attendance with history and scoped operations. |
| Demo role, banner dismissal, preferred workspace | nx:demoRole, nx:demoBannerDismissed, nx:workspace in sessionStorage. No shared domain records stored there. | Demo records last for the tab session, with reset. |
| Navigation/auth bookkeeping | nx:lastValidRoute, nx:returnTo, nx:identity; last permitted route/return destination; identity changes clear last-route/workspace. | Keep separate from demo entity store. |
| Settings | nx:prefs:notifications and nx:prefs:datetime in localStorage; no user/mode key. | Demo preferences must not cross into live mode or survive tab end. |
| Live-call pages in role preview | Profile, directory, Org, Accounts, Roles, Audit, search and auth helpers still call live adapters. No demo interception exists in staff.api.js/auth.api.js. | F02 must isolate both reads and writes before treating preview as a safe demo. |

## 4. Shared pages

Every route inherits its manifest permission plus shell controls above. Every listed sample banner has Dismiss as specified in §3.2. Unless noted, filters and edits below are local; no extra in-page permission check exists. Desired behavior is a follow-up card requirement, not current implementation.

### 4.1 Dashboard — `#/dashboard`

**Source:** `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `pages/Dashboard/Dashboard.jsx` under `client/src`; `client/src/data/apps.js`, `data/requests.js`, `data/calendarEvents.js`, `data/shift.js`; `hooks/useClock.js`, `hooks/appData.hooks.jsx`.

| Control / display | Current behavior |
|---|---|
| DashboardHome Workspace select | Shown when more than one allowed workspace/employee choice; local preferred initialized from nx:workspace; changes local state and storage. authorizedWorkspace uses preferred or priority admin, hr, manager, support. |
| Workspace landing links; My employee dashboard | Lists permitted module links, or no-tools text. All current modules available=true. Employee link appears with dashboard.read. No role metrics or banner on landing. |
| Quick Links (8 apps) | data/apps.js mapped without per-link capability filtering; click/Enter navigate; target route enforces access. |
| Company Highlights | Hardcoded Townhall announcement; no action. No My Tasks widget. |
| Clock In/Out; time/date; shift; progress; View Policies | Separate local clock; progress derives time of day versus SHIFT_START/END, not logged hours. Policy button navigates hr-policies; no in-page time.self/policy.read gate. |
| Requests pending count | Derived from provider leaveRequests with status pending. This is a real source-level handoff from TimeManagement. |
| View All; Add to list (dots) | Opens RequestSidebar view/add mode. Search only in view mode; view rows have no action. Add rows toggle custom div checkboxes, selected count; Save updates local chosen IDs; Cancel/X/backdrop close. No session persistence, focus management or keyboard checkbox handling. |
| Request catalog (14 entries) | Apply Leave, Apply Checkin Request, Apply Attendance Request navigate time-management; Raise Helpdesk Issue navigates helpdesk. No form is auto-opened. Initiate Flow, Request Letter, Request Feedback, Create Advance, Create Expense, Initiate Separation, Apply Shift Change, Apply Overtime, Apply Travel Request, Apply Training Request have no route/handler. Six defaults. Routed request articles have tabIndex but no key handler. |
| Leave / Birthdays / Anniversaries tabs | Fixture preview (up to two); empty message. Leave uses future start dates; birthdays/anniversaries use next annual occurrence. No event click. |

**Desired demo:** shared clock/count/events and scoped shortcuts; remember tile choices for tab session; explain unsupported requests. Workspace dashboard and selector behavior remain distinct from the employee view. S01/F04 own completion.

### 4.2 My Dashboard — `#/my-dashboard` (hidden)

**Source:** `client/src/App.jsx:PAGE_COMPONENTS`, `client/src/pages/Dashboard/Dashboard.jsx`.

Mounts Dashboard directly: inherits every employee control, fixture, counter, panel and limitation in §4.1, without DashboardHome's workspace selector/landing. The global sidebar selector still exists. No distinct compact implementation. **Desired demo:** S02 shares the employee dashboard's data and behavior rather than forking records.

### 4.3 Task Box — `#/task-box`

**Source:** `client/src/pages/TaskBox/TaskBox.jsx` (`TaskBox`, `CreateTaskModal`), `data/people.js` (`ME`, `ROSTER`), `data/tasks.js`, `hooks/appData.hooks.jsx`, `utils/format.js`.

| Control / display | Current behavior |
|---|---|
| Assigned to Me / Raised by Me tabs and badges | Filter by fixed fixture ME.id against assignee/assigner, not current auth persona. Counts derive provider tasks. |
| All / High / Med / Low priority buttons and counts | Filter active tab list; no Urgent filter although creation supports it. |
| Task cards / detail | Click/Enter selects, fallback first visible task. Detail read-only: issue type, status, overdue indicator, priority, due/created dates, description, assignee, reporter, labels, linked issues, attachment filenames. No status/reassign/edit/download action. |
| Create modal; X/backdrop/Cancel | Opens/unmounts modal, body scroll lock; aria dialog/title; no Escape, initial focus/trap/restore implementation. Closing loses draft. |
| Title; Issue Type; Description; priority radio-buttons | Task/Bug/Question/Feature; Urgent/High/Medium/Low. Trimmed title required; inline error retains draft. Native buttons with radio roles but no roving arrow-key behavior. |
| Assignee / Reporter | Fixed ME+ROSTER options; no role scope. Assigning others is possible with only task.self. |
| Labels text, suggestions, Create label, remove X | Local chips; Enter adds custom text; suggestion li clicks lack keyboard activation. |
| Due Date; Attachments | Urgent requires date via native validation; missing nonurgent date becomes now. File picker stores names only, replaces selection; accept hint and 10 MB copy, no size validation/upload or custom drop handler. |
| Create Task | Builds TASK-Date.now ID, OPEN status, current ME assigner; preserves supplied fields in provider; selects created task and relevant tab, resets priority filter, closes. No explicit success notice. |
| Loading / empty | ready spinner; no tasks/select-task states. Seed failure not distinguished from empty. |

**Desired demo:** stable IDs, scoped persona tasks/assignees, shared Manager task changes, session persistence, meaningful validation and honest file metadata. No real upload. Completion cards S05 and M05 own the flow.

### 4.4 Profile — `#/profile`

**Source:** `client/src/pages/Profile/Profile.jsx`, `hooks/auth.hooks.jsx`, `api/auth.api.js:updateUserProfile`, `api/staff.api.js:staffRpc`.

| Control / display | Current behavior |
|---|---|
| Hero/Portal roles | Auth display name, initials, auth email and roles; staff job title/department from my_staff_record. No avatar picker. |
| Employment details | Live-call staff number, company, department, job title, reporting manager, start date, company timezone; Not set fallback. Read-only. |
| Edit display name; First name; Last name; Save display name | Edit button toggles form; required/max100 fields initialized from profile. Save trims names, directly updates profiles via Supabase, refreshes access, closes on success. No dedicated Cancel. |
| Busy / error / success | Save disabled while busy; success/failure status text. Failed save retains draft; read error asks refresh, no Retry control. Employment loading status. |

No personal phone/email/address/emergency-contact form; no employment editor. **Desired demo:** employee edits own fictional personal/emergency details with history as applicable; work fields remain scoped; demo saves never call the live adapter. Keep current live name update intact.

### 4.5 Time Management — `#/time-management`

**Source:** `client/src/pages/TimeManagement/TimeManagement.jsx` (all panels), `data/timeManagement.js`, `data/calendarEvents.js`, `hooks/useClock.js`, `hooks/appData.hooks.jsx`.

| Control / display | Current behavior |
|---|---|
| Clock In/Out; timestamps; Today's punches | Local clock and punches list; empty state. No shared clock, attendance RPC, policy checks or midnight rollover of punches. |
| Quick stats; attendance metrics | Fixture QUICK_STATS/QUICK_STAT_CONFIG and ATTENDANCE_METRICS, not derived from punches. |
| Week / Month; chart/legend/tooltips; history | Switches ATTENDANCE_WEEK/MONTH chart data; metric values unchanged. History always ATTENDANCE_WEEK. History empty markup exists; no date filter. |
| Leave Balances View All/Show Less; Apply | Shows first two/all fixture cards. Remaining=total-used and percent ring; labels say hours. Apply opens sidebar with type. No ledger update. |
| Upcoming holidays View All/Show Less | First four/all HOLIDAYS derived from PH_HOLIDAYS, independent of HR holiday editor. |
| Pending Requests; New Request / empty Create Request | Displays entire provider leaveRequests, including nonpending status rows. No row detail/cancel. Does not wait for provider ready. |
| Leave dialog Leave Type; Date From/To; Reason; Message | Required type/start/end/reason; start<=end; validation errors preserve input. Message optional. No hours/overlap/balance/working-day validation. |
| Recipient search; suggestions; chips/remove | Fixed RECIPIENTS; arbitrary optional multiple recipients. No manager/fallback resolution; clickable suggestions lack keyboard handling. |
| Attachment drop zone/picker; remove | Up to three File objects locally, submit retains names only. No upload; excess silently truncated, no content validation. Hidden picker reached by clickable div. |
| Submit Request | Adds lr-Date.now record with recipients/message/names/status pending to provider; closes dialog. No notification, approval queue, ledger or calendar mutation. |
| Dialog X/Cancel/backdrop | Unmounts draft. aria-modal present; no title association, focus trap/restoration or Escape handler. |
| Attendance correction Date / Punch Type / Time / Reason; Submit | Clock in/out select; date/time/reason truthiness validation (whitespace reason accepted). On success prepends mc-Date.now to page-local corrections, clears form; failure retains fields. List displays date/type/time/reason, no review/status. |

**Desired demo:** shared attendance/balances/leave; computed hours; mandatory reason/history for manager corrections; route leave to actual manager or fallback; retain drafts after invalid submissions; honest attachment metadata. Employee, Manager, HR and calendar pages must all consume the same entities before Q01 verifies the flow.

### 4.6 Employees — `#/employees`

**Source:** `client/src/pages/Employees/Employees.jsx`, `api/staff.api.js:getDirectory`.

Live-call `staff_directory({team_only:false})`; search name/position, All/derived unit chips and Clear filters. Header counts total people/units; status counts filtered/total. Cards show name, job, department, reporting manager, work-email mailto and derived Lead badge. No detail click or profile link. Loading spinner; error text asks refresh; empty search has reset. `teamOnly` component prop exists but this route does not pass it; `#/team` uses ManagerPages instead.

**Desired demo:** fictional shared employee directory, safe work fields only, scoped search/detail as its card requires; no personal contacts. Preserve live directory call in live mode.

### 4.7 Calendar — `#/calendar`

**Source:** `client/src/pages/Calendar/Calendar.jsx`, `data/calendarEvents.js`.

Today and previous/next month change local date; filter dropdown has View All, All Leave, My Team Leave, My Leave, Pending Leave, Birthdays, Anniversaries. Outside click closes it; no Escape handler. `team` behaves like all leave (no reporting filter), `mine` uses fixture isMe. Holidays appear only in all. Day cells/event chips/title tooltips/+N overflow are inert; no detail modal. Legend is static; upcoming next-30-day list is anchored to module TODAY, not selected month; empty copy exists. No page fetch or loading/error state beyond App Suspense. No mutable event store.

**Desired demo:** shared holidays and scoped leave, consistent self/team filters, truthful event details; no inferred handoff from mere shared fixture imports.

### 4.8 HR Policies — `#/hr-policies`

**Source:** `client/src/pages/HRPolicies/HRPolicies.jsx`, `data/policies.js`.

Dynamic fixture import; search title/summary, Clear search, All/category chips (Code of Conduct, Leave & Attendance, Compensation & Benefits, IT & Security, Health & Safety, Remote Work), filtered/total count and empty Clear filters. Read-only rows show title, summary, category, version, owner, updated date, acknowledgment-required badge. No document/detail/download/acknowledge action. Loading spinner and refresh-only error.

**Desired demo:** shared published policies and persona acknowledgments; HR publishing must update this source. Any unavailable file operation must be explained, not simulated as a real download/upload.

### 4.9 Helpdesk — `#/helpdesk`

**Source:** `client/src/pages/Helpdesk/Helpdesk.jsx`, `data/helpdesk.js`.

New Ticket toggles inline form. Subject, Category, Priority, Description are controlled. Submit validates trimmed subject only (retains fields on failure); blank category defaults first; creates HD-(1000+list.length+1), Open, dates, category/priority/subject. **Description is omitted then cleared.** Success closes form; Cancel hides it but retains draft until route unmount. No success notice. My Tickets lists static/provider-independent page-local tickets; no search/filter/detail/status/comments/assignment. FAQ buttons expand one answer, with aria-expanded/controls. Loading, error asking refresh and empty ticket text exist. No Support handoff. FAQ claims about personal contact editing and days-based balances are not evidence of working UI.

**Desired demo:** shared tickets routed to Support, retained description, stable requester/queue IDs, scoped ticket threads/statuses. No real email or upload.

### 4.10 Org View — `#/org-view`

**Source:** `client/src/pages/Organization/Organization.jsx`, `components/OrgChartView/OrgChartView.jsx`, `api/staff.api.js`, `utils/staff-tree.js`, `utils/orgData.js`.

Live-call getDirectory -> staffTree -> org statistics. Header employee badge and Total Employees, Departments, Reporting Levels, Individual Contributors derive tree. Search name/role and Clear; Org chart/Tree/List buttons. Chart/tree dim unmatched nodes (ancestor opacity also affects descendants); list filters name/position/email. Tree branch div click toggles children without keyboard handler. List work-email mailto. Export calls `window.print()`, not a generated data export. No zoom/pan/selected-node detail/editor. Loading, read error asking refresh, no-active-staff state; no dedicated no-search-results message.

**Desired demo:** same fictional shared reporting graph and safe work fields; manager/HR changes reflected; keyboard-operable tree. Keep live read/print behavior.

### 4.11 Settings — `#/settings` (hidden)

**Source:** `client/src/pages/Settings/Settings.jsx`, `data/settings.js`, `utils/format.js`.

Notifications / Preferences tabs. Notification grid spans 17 event definitions in HR Docs, Recognition, Attendance, Task Delegation, Leave, Other; Email, Email CC, Mobile, Bell switches render only where corresponding has* flags are true, otherwise dash. Each switch has event-specific aria-label and aria-checked. Preferences selects: Date format (6), Time format (2), Timezone (5). Writes immediately to browser localStorage, flashes Saved for 1.8 seconds; no Save/reset button. Bad stored JSON falls back; write exceptions have no user-facing handler. Dynamic fixture load/error states. No security/session/theme/density/locale controls. Format helpers do not consume these preferences; bell contents/read flags are unaffected.

**Desired demo:** scoped session preferences applied consistently where promised; accurate local-save/error feedback; retain existing live-mode behavior separately.

## 5. System Administration

All routes require admin.workspace plus their manifest capability. No implicit HR permission.

### 5.1 Accounts — `#/accounts`

**Source:** `client/src/App.jsx:RouteContent`, `client/src/pages/Workspace/StaffAdministration.jsx`, `api/staff.api.js`.

Live-call staff_administration loads employee/account provisioning rows: name, work email, status (`employment_status || account_status`), invitation state. No search/filter/counter or roles editor. Loading, error/Retry loading, empty records, success notice and busy-disabled actions exist.

| Control / fields | Current behavior / extra permission |
|---|---|
| Send / Resend invitation | account.invite and invitation_state in requested/sending/sent. Calls sendInvitation -> POST /api/protected/invitations/:staffId/send with real session. “Sent” label is adapter success, not simulated. |
| Suspend / Restore access | account.deactivate, not deactivated and not invited; suspended -> active, otherwise -> suspended. Opens inline transition form. |
| Deactivate | account.deactivate and not already deactivated; opens form. |
| Reason; Confirm access change; Cancel | Required min3/max500 textarea; submit calls set_staff_access(staff_id,new_status,change_reason). Busy disabled; failure retains form/reason. Success reloads data, closes and resets reason; 23505 gets duplicate error copy. |
| Retry loading | Increments fetch attempt. Also offered for mutation errors. |

**Unreachable branch, not a current Accounts control:** `hr = !accounts && ...` guards Add staff member; Departments disclosure/Department name/Create department; New/Edit staff form (staff number, first/last name, work email, job title, start date, department, reporting manager, reason, Save/Cancel); Edit staff; Request account. The code calls create_department/save_staff_record/request_staff_invitation, but **no App route mounts StaffAdministration without accounts**. HR Lifecycle uses EmployeeLifecycle. Do not count these forms as routed UI or a verified HR-to-invitation handoff.

**Desired demo:** isolated fictional account actions with history and clear simulation; never send an email. HR employee edits remain in HR workspace. Preserve existing live provisioning/access adapters.

### 5.2 Roles & Permissions — `#/roles-permissions`

**Source:** `client/src/pages/Workspace/RoleAdministration.jsx:RoleAdministration`, `api/auth.api.js`.

get_role_administration live-call table: email, active/inactive, assigned roles (or Unassigned). Edit roles shown when !readOnly and role.assign. Select account initializes checkbox role list and clears reason/notices. Reason textarea required min3/max500; Save role assignments disabled while saving or trimmed reason<3; no-role warning. Calls set_user_roles then refreshProfile and reload. Success closes selection; failures retain it; 22023 shows backend message. Cancel, Retry, Permissions by role disclosure and System Administration dashboard link. Loading status; no explicit empty account state, filters, grant-date editor or client last-admin guard. `readOnly` variant is not routed as Accounts.

**Desired demo:** fictional assignments/history with simulated rules only; preserve live grants and avoid live calls from demo.

### 5.3 Organization Configuration — `#/organization-configuration`

**Source:** `client/src/pages/Admin/AdminPages.jsx:OrganizationConfig`, inline DEPARTMENTS.

Table department/parent, row-click DetailPanel/Close, uncontrolled Name/Parent inputs. Save (local) only closes panel; values never read, rows never updated. No add/delete/timezone/company editor. Shared table empty fallback. **Desired demo:** validate and retain actual fictional department edits, shared org state/history; configuration distinct from HR employment edits.

### 5.4 Feature Flags — `#/feature-flags`

**Source:** `client/src/pages/Admin/AdminPages.jsx:FeatureFlags`, INITIAL_FLAGS.

Code/scope/rollout/description table; Toggle changes local Enabled->Disabled, all other values (including Canary)->Enabled. No reason/audit, shared consumers or feature effect. Subtitle's “audited” claim is not implemented. **Desired demo:** explicit simulated changes/history; never claim a live feature rollout.

### 5.5 Integrations — `#/integrations`

**Source:** `client/src/pages/Admin/AdminPages.jsx:Integrations`, INTEGRATIONS.

Read-only name/status/lastSync table; row detail and Close show fixture status/last sync/configuration placeholder. No connection/config fields/secrets/auth/retry action. **Desired demo:** keep clearly fictional/read-only; no simulated real integration.

### 5.6 Security Audit — `#/security-audit`

**Source:** `client/src/pages/Workspace/RoleAdministration.jsx:AccessAudit`, `api/auth.api.js:getAccessAudit`, `api/staff.api.js`.

Promise.all live calls get_access_audit/get_staff_audit; merges with role-/staff- key prefixes, sorts occurred_at descending. Displays time, reason, action, account/staff or Organization, actor, old/new roles where present. Subtitle says latest 100 each and “sample/live”; no frontend fixture branch or frontend limit. System Administration dashboard link; Retry; loading/empty/error. No filters, pagination, export, edit/delete or detail modal. **Desired demo:** isolated visible demo change history; preserve live read path separately.

### 5.7 System Health — `#/system-health`

**Source:** `client/src/pages/Admin/AdminPages.jsx:SystemHealth`, HEALTH_CARDS/JOBS.

Read-only API Healthy, Database Healthy, Worker Degraded fixture cards; job name/status/last run table. Only banner Dismiss is interactive; no check/retry/filter. **Desired demo:** explicit sample statuses, never a claimed live check.

### 5.8 Fallback Leave Approvals — `#/fallback-leave-approvals`

**Source:** `client/src/pages/Admin/AdminPages.jsx:FallbackLeaveApprovals`, FALLBACK_REQUESTS.

Pending-only fixture rows, detail/Close shows type/hours/dates/reason, Approve/Reject update local status and close. Empty routed-requests text. No rejection input, retained decision reason/history, employee handoff or fallback configuration field/save (despite banner mentioning config). All displayed rows are fixed fixtures, not actually routed by selected persona. **Desired demo:** only explicitly routed shared requests for fallback persona; decisions/history reflected in employee view.

## 6. HR Administration

**Source for every subsection:** `client/src/pages/HR/HRPages.jsx`, named export and constants below. No HRPages export calls a live API. Route gates are in §2; no useAuth/action-level check in this file. Local fixture rows are described as HR-scoped but not selected by a current persona/company relationship.

| Section / route / export | Controls, fields, counters and current behavior | Desired demo behavior |
|---|---|---|
| **6.1** `#/people-administration` / HrPeopleDirectory | EMPLOYEES; Search people by name, All/department select; row detail/Close shows department/manager/status/start/email. Headcount=4, Onboarding=1, Offboarding=1 derived from full fixture (not filter). Table No data. Banner's Accounts-editor direction is false (§1/§5.1). | Shared HR-scoped people, safe/private field distinction and valid record handoff. |
| **6.2** `#/employee-records` / EmployeeRecords | Employee select by fixture id; identity/employment/documents/audit tabs. Identity name/email, employment department/manager/status/start. Edit employment (HR) always rendered in employment tab but no handler. Documents and Audit are explicit placeholders. No leave balance/history editor. | Actual scoped employment/private-detail form and history, action gate; preserve invalid drafts. |
| **6.3** `#/attendance-administration` / HrAttendance | ATTENDANCE; All/employee name filter and Date; read-only employee/date/in/out/hours/exception table, filtered empty state. No counters/mutations. Demo HR/Multi currently denied (§2). | Shared scoped attendance and accurate filters; demo access addressed separately from live grants. |
| **6.4** `#/employee-lifecycle` / EmployeeLifecycle | Local EMPLOYEES copy; Onboarding/Active/Offboarding columns, per-column empty state; per-card Move to other stages immediately changes status. No reason/history/effective-date input; no invite button, only text claiming an invite affordance. | HR lifecycle operations with visible reasons/history, coherent shared employee state; no email simulation. |
| **6.5** `#/leave-policies` / LeavePolicies | LEAVE_TYPES table code/name/paid/attachment. Effective date and Accrual hrs/month uncontrolled (default 8); Cap hrs controlled (120), Allow negative checkbox. No Save, selection of a policy/type, add/delete or persistence; edits not consumed. | Validated session policy/type operations with explicit save/cancel, consistent hour-based calculations. |
| **6.6** `#/leave-adjustments` / LeaveAdjustments | Employee and Leave type selects use names; Signed hours/Reason and Submit Adjustment. Rejects empty hours or trimmed blank reason, retaining fields; does not reject zero. Adds Date.now ID to local LEDGER; before=global first ledger row.after or 100, not selected employee/type. Clears hours/reason on success. Ledger employee/type/hours/reason/before/after read-only. | Scoped balance per employee/type, validated signed amount/reason and visible history; update shared balances. |
| **6.7** `#/holiday-administration` / HolidayCalendarHr | HOLIDAYS; 2026/2027 filter; Add Holiday toggles inline date/name/paid form; uncontrolled values never read; Save no handler. Filtered table and empty state. No edit/delete. | Real fictional holiday operations shared with calendar/time pages, no silent loss. |
| **6.8** `#/policy-administration` / PolicyAdministration | POLICIES table title/version/audience/effective/acknowledged-total counts. Publish calls setItems(prev=>prev); Archive no handler. No editor/detail/selection; acknowledgment counts fixed. | Shared versions/audiences/publication and persona acknowledgment totals. |
| **6.9** `#/people-requests` / HrRequests | HR_REQUESTS read-only requester/type/status/date table; Planned text; no filter/detail/assign/approve fields or actions. Table empty fallback only. | Scoped supported fictional requests; explain unavailable workflows. |
| **6.10** `#/people-reports` / HrReports | Headcount and department counts derived from EMPLOYEES; Turnover=4%, Leave Hours=128 hardcoded. No filter/export/row action or chart. | Derive supported measures from shared HR-scoped records; label unavailable metrics. |

All ten include their manifest banner/Dismiss. Shared DataTable/DetailPanel limitations apply; no simulated loading/error path for inline fixtures. New interactive states belong to each HR card.

## 7. Manager Workspace

**Source for every subsection:** `client/src/pages/Manager/ManagerPages.jsx`, named exports/constants. Route gates in §2; no per-person authorization or live call in this file. TEAM's “direct reports” comment is a fixture claim, not a computed reporting relationship.

| Section / route / export | Controls, fields, counters and current behavior | Desired demo behavior |
|---|---|---|
| **7.1** `#/team` / TeamOverview | TEAM name search, roster row/DetailPanel Close; position, attendance, leave, taskLoad read-only. Present=2, On Leave=1, Exceptions=1 derived from unfiltered TEAM. No employment/balance/attendance editor. | Direct-report selector; immediate job title, department, reporting line, balance and attendance edits with required reason and visible shared history. |
| **7.2** `#/team-calendar` / TeamCalendar | All/employee name select from TEAM; TEAM_LEAVE_EVENTS table employee/type/from/to; filtered empty. No grid/date navigation/detail/action. | Current direct-report shared approved leave/holidays, useful date/filter controls. |
| **7.3** `#/leave-approvals` / LeaveApprovals | INITIAL_APPROVALS pending table, pending badge count; row detail/Close type/hours/date/request reason. Rejection reason textarea controlled but discarded. Approve/Reject update status, close and clear reason. History table shows decided employee/type/status only; no reason/actor/time. Empty pending state. No scope/self-approval checks. | Routed shared leave, validated decisions/reasons/history with scoped approver and balance/calendar effects. |
| **7.4** `#/attendance-exceptions` / AttendanceExceptions | INITIAL_EXCEPTIONS table rows selectable; detail/Close, Approve attendance correction and Reject both mark exception resolved. INITIAL_CORRECTIONS table has no row action; setCorrections unused. No reason field; resolved exceptions stay listed. Separate empty states. | Distinct approve/reject and reason/history; shared attendance corrections and direct edits under approved demo rules. |
| **7.5** `#/team-tasks` / TeamTasks | INITIAL_TEAM_TASKS; All/assignee filter, target assignee select from TEAM, Reassign tt1/tt2/tt3 buttons for filtered rows. Mutates local assignee name; may disappear under current filter. Empty state. No create/status/detail/history or TaskBox link. | Shared scoped task IDs/assignment, session updates visible to employee. |
| **7.6** `#/team-reports` / TeamReports | This week/This month select changes range state only; Export has no handler. Attendance Rate=Present/TEAM.length=50%; Leave Hours=24 and Task Completion=62% hardcoded. TEAM name/attendance/taskLoad table. | Accurate shared scoped aggregates and functional or explicitly unavailable export. |

All six include manifest banner/Dismiss and shared primitive limitations. No page loading/error state for inline fixtures. Manager mutations reset on unmount and never update HR or employees.

## 8. Support Operations

**Source for every subsection:** `client/src/pages/Support/SupportPages.jsx`, named exports/constants. Route gates in §2. Only KnowledgeBase checks an additional action permission. Queue/assignment membership is not derived from the active persona.

| Section / route / export | Controls, fields, counters and current behavior | Desired demo behavior |
|---|---|---|
| **8.1** `#/queues` / QueueInbox | QUEUE_TICKETS; subject/id search, row detail/Close shows subject/requester/queue/priority/status/SLA. Assign to me has no handler. Open Tickets=all not Resolved (3), Unassigned=2, Urgent=1 derived from full fixtures. No queue tabs/filter/watch. | Shared employee-created tickets in allowed Support queue; actual fictional assignment/history. |
| **8.2** `#/assigned-tickets` / MyAssignedTickets | MY_TICKETS read-only list; row detail/Close; Internal note uncontrolled textarea never read; Update Status no handler and no status select. Empty fixture state exists. | Assigned-persona shared ticket status, messages and requester-visible updates with internal-note separation. |
| **8.3** `#/escalations` / SlaEscalations | ESCALATIONS read-only id/subject/priority/SLA/owner/status. At Risk/Breached counts use substring matches on fixture SLA strings (1 each). Empty state; no escalation button/reason field. | Supported fictional escalation/history, honest sample timing; no claim of live SLA monitoring. |
| **8.4** `#/knowledge-base` / KnowledgeBase | ARTICLES title search, table title/category/status/updated; includes Draft rows. knowledge.manage adds inert Edit article buttons. No detail/editor/category filter. Empty search state. | Scoped shared readable articles and functional demo editor where permitted. |
| **8.5** `#/queue-analytics` / QueueAnalytics | Fixed Open Tickets=8, Avg First Response=1.4hrs, SLA Met=92%; IT/Facilities open/breached/resolved table. No chart/date filter/action. | Derive available measures from shared scoped tickets and label unsupported metrics. |

All five show PLANNED/Dismiss. DataTable/DetailPanel limitations apply. No live calls, async loading or failure paths. Helpdesk's HD IDs and low/medium/high priorities are separate from Support TKT IDs and urgent/high/normal priorities; repeated TKT-2002 across constants is not shared mutable state.

## 9. Auth, routing, error and fallback views

**Source:** `client/src/App.jsx`, `hooks/useNavigation.js`, `components/ProtectedRoute/ProtectedRoute.jsx`, `pages/Login/Login.jsx`, `pages/Workspace/AcceptInvitation.jsx`, `pages/ErrorPage/ErrorPage.jsx`, `pages/ErrorPage/errorContent.js`, `components/ErrorBoundary/ErrorBoundary.jsx`, `pages/PageStub/PageStub.jsx`, `main.jsx`; adapters in `api/auth.api.js`, `api/staff.api.js`.

| Entry / view | Controls, fields, current state and handoff | Desired demo distinction |
|---|---|---|
| Empty browser hash | useNavigation defaults login. Exact hash matching only; #/ alone, query suffixes or internal workspace IDs are not aliases. | Preserve registered routing contract. |
| `#/login` (publicOnly) | Email required/type email; Password required; Forgot? mailto HR with reset subject; Log In invokes Supabase signInWithPassword. Busy disables submit; alert error retains fields. Auth success redirected by guard to permitted return route or home. Decorative autoplay muted loop video has no controls. No demo entry on login. | Preserve real auth; any demo entry must not create a real session/email. |
| `#/accept-invitation` (direct App branch) | Session loading text; no user -> invitation instructions/Back to sign in. User -> email, New password required min12, required identity-confirm checkbox; Complete account setup disabled busy/unconfirmed. Calls auth.updateUser then accept_staff_invitation, refreshProfile, dashboard. Failure retains fields; earlier password write may already have succeeded. Sign out catches error visibly. No invitation-role guard here. | Preserve live setup; isolate preview from this write path. |
| ProtectedRoute loading | Signing you in status/spinner, children not mounted. | Explicit loading also for demo restoration. |
| Unauthenticated protected entry / 401 | Registered destination saved nx:returnTo; replace login. AuthError 401 transient fallback has Go to Sign In only. | No unauthorized data mount. |
| Route denied / 403 | AuthError shows role and 403; Go to workspace, Go back, up to four permitted primary quick links. | Simulated demo denial, not backend security. |
| Access-resolution failure / no permitted home | Standalone ErrorPage 503 for verification failure; 403 for inactive/unresolved access or no home. Retry=refreshProfile; Sign out (reload fallback on failure). | Do not turn errors into fictional success. |
| Unknown hash / 404 | NotFound inside shell after auth; shows requested hash, Go to workspace, Go back and permitted quick links. Unknown route does not set lastValidRoute. | Explicit not-found state. |
| ErrorBoundary / 500 | main nests boundary inside AuthProvider; render/chunk failure -> standalone ServerError, Reload only; logs error. No automatic reset on navigation. | Honest recoverable failure UI. |
| ErrorPage content 400/502/504 | Error copy defined but no current App route/call site selecting these codes. Shared defaults: workspace/back; focus heading on code change. | Inventory definitions without pretending they are routes. |
| ServerError 503 helper | Export defaults standalone with Reload; actual access 503 above uses ErrorPage Retry/Sign out instead. No dedicated URL. | Preserve distinction between helpers and mounted states. |
| PageStub | Registered missing-component fallback; icon/title/PLANNED text, no controls. Zero current registered routes reach it. Does not handle unknown URLs. | Explicit unavailable explanation for future unmapped modules only. |

ErrorPage Go back validates nx:lastValidRoute against current permissions, then falls back to home/login (not history.back). Heading receives programmatic focus. Direct denied route does not mount page content, though shell controls can remain visible. Shared shell links may navigate to denied destinations as recorded above.

## 10. Cross-page handoffs and approved future contract

**Evidence:** page sources above plus `client/src/hooks/appData.hooks.jsx`, `hooks/auth.hooks.jsx`, `data/demoAccess.js`, `utils/format.js`, `data/requests.js`. “Present” below means visible in source, not an end-to-end browser pass.

| Handoff / entity | Current implementation | Desired isolated demo behavior |
|---|---|---|
| TimeManagement -> Dashboard pending count | Present through provider leaveRequests; retained during page navigation, lost on refresh/persona remount. | Same request IDs and statuses across session. |
| Leave -> Manager/Fallback -> employee/balance/calendar | Absent: separate INITIAL_APPROVALS, FALLBACK_REQUESTS, TEAM_LEAVE_EVENTS, LEAVE_EVENTS and LEAVE_BALANCES. | Resolve manager/fallback, persist decision/reason/history, update relevant shared views. |
| Attendance clock -> Dashboard/Manager/HR; correction -> review | Absent: independent clock hooks, local correction arrays, separate fixture histories/exceptions. | Shared employee attendance, immediate authorized manager demo edits with reason/history. |
| Manager employment edits -> Profile/Directory/Org/HR | No Manager editor; work-field live reads and unrelated TEAM/EMPLOYEES populations. | Stable IDs/reporting graph, direct-report scoped edits, safe directory fields. |
| Employee personal/emergency details -> scoped record views | No form or shared private-details store. | Self-service fictional private data, withheld from directory/Org and unauthorized roles. |
| HR leave adjustments/policies/holidays -> employee/calendars/reports | Absent; local ledger uses wrong global before value, policy/holiday saves missing. | Single source for each entity and derived scoped counters. |
| Helpdesk -> Support queues/assigned/escalations -> requester | Absent; separate IDs/fixtures, description lost; no messages. | Shared tickets routed to Support and scoped threaded updates. |
| TaskBox -> Manager TeamTasks -> employee | Absent despite TaskBox's provider storage; Manager local task array is independent. | Shared task IDs and scoped assignment/state/history. |
| HR policy publish -> employee acknowledgment -> totals | Absent; separate policies fixtures, no-op publish/archive, no acknowledgment action. | Shared policy versions and per-persona acknowledgments. |
| Notifications -> entity / Settings -> notifications and date formatting | Read flags only; no entity navigation; preferences neither filter bell nor configure format helpers. | Scoped notifications, meaningful destinations and applied supported preferences. |
| Dashboard previews -> Calendar / TimeManagement holidays | Same read-only calendarEvents fixture import; no mutation propagation. Birthdays use annual occurrence on Dashboard but exact dates on Calendar. | Consistent shared event projections. |
| Global search person -> Employees | Hash-only navigation; person ID not passed. | Preserve selected fictional employee/context. |
| HR provisioning request -> Accounts send -> invitation accept | HR request branch exists but unrouted; Accounts sends existing requested rows; invitation route is wired. No complete UI flow proven. | Distinct HR/System responsibilities; simulated records/history only, never email/password effects. |
| Profile name -> shell; role assignment -> access | Live adapter then refreshProfile; no fictional branch. Directory work names remain separate from profile display names. | Preserve live behavior, isolate demo mutation/refresh paths. |

### Approved requirements still to implement

F02/F03/F04 establish a clearly labeled DEV-only isolated demo with fictional related personas and stable IDs. Records must survive refresh and persona changes in the same tab, reset on tab-session end, and support manual reset. This currently does **not** exist. Demo authorization is a presentation/workflow simulation, never backend enforcement.

Employees may edit their own demo personal/emergency details. Managers may immediately edit direct reports' demo job title, department, reporting line, leave balance and attendance with a reason and visible history. HR manages scoped employee/HR records. Leave routes to manager/designated fallback; employee tickets route to Support. System Administration and HR Administration remain separate. These approved rules supersede older mock-only/read-only instructions for future demo work, without changing live permissions.

Each owning page card must complete relevant loading/empty/error/validation/denied/success states and keyboard/focus/responsive behavior. Native fields usually retain draft on failed validation; explicit loss/no-op cases above must be resolved. This source audit has not measured contrast, layout overflow, responsive rendering, screen-reader output or keyboard usability in a browser.

### Deferred backend requirements (not implementation instructions)

- Preserve existing auth, profile, directory, account, role and audit adapters in live mode; demo adapters must never forward fictional reads/writes to them.
- Any future production employee/private-detail editing, manager mutations, leave/attendance decisions and ledgers require separately authorized backend validation, scope enforcement and audit contracts. F01 does not verify their deployment or grant changes.
- Production tasks/tickets/messages, policy publication/acknowledgments, preferences/notifications and report calculations need separately verified service contracts; lack of a frontend call does not establish absence of a backend.
- Real email, uploads/storage, integration operations and health checks stay outside demo simulation. No fake server-persistence success messages.
- Q01 owns complete cross-role UI verification after participating cards are complete; this inventory only establishes source-level contracts and gaps.

## 11. Verification record

F01 scope: documentation only. Route coverage is checked against the executable nav registry, App mappings, auth branches and error helpers. Every registered route has a manifest entry and control section; hidden routes are counted explicitly. All routed page components, shell, SharedUI and supporting adapters/hooks were inspected. No credentials, live service requests, database checks, dependency changes, commits or application edits are required for this baseline.

Checks completed on 2026-12-07:

- `pnpm build` — passed (146 modules). Existing mixed static/dynamic import warning for staff.api.js and plugin timing warning; no build failure.
- `pnpm exec node --test tests/protected-route.test.mjs tests/exported-authorization.test.mjs` — 6/6 passed. These use local authorization fixtures (including an in-process test database), not the deployed database or real accounts.
- One-off source coverage check — passed: 40 manifest rows, 9 visible/31 hidden entries, exact registry capabilities, App mappings, banner props parsed from each exported page component, auth/error entries and 27 explicitly qualified source paths. An initial aggregate-count assertion had the wrong expected PLANNED total (14); it was replaced with per-component comparisons against source. No application defect or edit resulted.
- `git diff --check` — passed. Only this inventory and the historical-audit notice changed.

These checks do not certify browser cross-page flows, visual/accessibility behavior, deployed backend readiness or live mutations. No live database verification was performed.

### S03 deferred production requirements

Demo self-service fields are tab-session simulations. Production personal and emergency-contact editing requires an independently authorized service contract, validation, private-data access controls, and audit policy; the live Profile remains display-name-only. Manager and HR employment editing likewise requires separate production authorization and audit contracts. S03 verifies the shared-state projection, not complete manager or HR page flows.

### S06 deferred production requirements

The live directory continues to use the existing staff directory service and its authorization. Production employment changes and their audit and scope enforcement require separately authorized backend contracts; the demo directory only projects fictional session changes. Complete manager and HR editing flows remain for their owning cards and Q01.

S10 organization view: the existing live directory remains the source for the live chart. Production reporting-line mutations require separately authorized server-side existence, cycle, scope, and audit enforcement; the demo's client-side checks do not provide backend security. Full manager/HR-to-organization browser flows remain for their page cards and Q01.
