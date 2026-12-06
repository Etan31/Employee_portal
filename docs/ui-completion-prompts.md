# UI Completion Prompt Pack

**Date:** 2026-12-06
**Companion audit:** [`frontend-ui-audit.md`](./frontend-ui-audit.md)
**Purpose:** copy-paste prompts to fix and finalize the UI page by page, workspace by workspace.

---

## How to use this pack

1. Run **Phase 0** first. It creates the shared API, status, and state primitives every page prompt depends on.
2. Then run **Shared pages → Manager → HR → Support → Admin → Final QA**.
3. Use **one prompt card per agent session** as the default. Do not combine two page prompts that edit the same shared file.
4. After every prompt: run `pnpm build`, run the relevant checks, append a short entry to `docs/activity-log.md`, and commit the result.
5. If a page has no backend, the prompt is marked **PLANNED**. Do not invent local persistence or new database schema in that prompt. Make the UI honest and remove dead controls.
6. If an RPC named in a prompt does not exist in the target database, stop and report the gap. Do not silently fall back to mock data.
7. Keep the existing Nexus layout, tokens, typography, and class conventions. This is a completion pass, not a redesign.

### Session policy (read this before starting)

- **Default:** one card per session. Start a fresh session only after the card's **Done when** is satisfied and the work is committed.
- **Do not start a new session mid-card.** If the build fails, an RPC errors, or the agent gets stuck, keep working in the same session until the card is complete.
- **Phase 0 is strictly sequential:** P0 → P1 → P2 → P3. Do not start page cards until all four are committed.
- **Large cards may be split into sub-sessions by scope bullet** (for example S03: clock/attendance, then balances/catalog, then leave requests). The card is not done until every sub-part passes its Done-when checks.
- **Never run two sessions/agents in parallel on the same working tree.** Use separate git worktrees or branches if you need parallelism.
- **New sessions do not lose code.** They only lose chat context; the repository, `docs/ui-control-inventory.md`, and `docs/activity-log.md` are the memory.
- **Commit after each card.** Suggested branch per phase: `ui/foundation`, `ui/shared`, `ui/manager`, `ui/hr`, `ui/support`, `ui/admin`, `ui/final`.

### Data modes used in every prompt

| Mode | Meaning | Required behavior |
|---|---|---|
| **WIRE** | Backend table/RPC already exists | Replace mock data and local writes with the real RPC; persist after refresh; reflect across roles |
| **VERIFY** | Page is already real | Fix inaccurate banners, missing states, permission leaks, and dead controls; do not replace the data source |
| **PARTIAL** | Some data is real, some has no backend | Wire the real parts; render `PlannedState` for the rest; never mix fake writes into real data |
| **PLANNED** | No backend exists | Remove fake persistence and dead mutation controls; keep only clearly labeled read-only preview content or an honest empty state |

### Non-negotiable global rules

- **Every visible control must work or be visibly disabled with a reason.** No dead buttons, no inputs that silently discard data, no “Save” that does not save.
- **No new mock datasets, no new `localStorage` domain persistence, no new in-memory domain stores.** Existing sample modules may stay only as clearly labeled read-only previews.
- **No direct table writes from the browser.** Reads may use RLS; writes go through RPCs or the existing Express endpoints.
- **Permissions are capability codes, not role names.** Gate routes and controls using `docs/permission-matrix-and-glossary.md`.
- **Remove `DemoBanner` from real pages.** Keep it only on pages still showing sample content, and make the copy specific.
- **No schema changes in these prompts.** The target schema is documented in `frontend-ui-audit.md` §5 and requires separate backend prompts.
- **No new libraries** (no Tailwind, Redux/Zustand, Storybook, component kit). Use existing patterns.
- **Every page needs loading, empty, error, and permission-denied states.**
- **Finish with:** no unused imports, no orphan mock module imports, `pnpm build` passes, relevant tests pass, `docs/activity-log.md` updated.

---

## Prompt index

| ID | Page / module | Route | Mode | Depends on |
|---|---|---|---|---|
| P0 | Baseline control inventory & terminology lock | — | VERIFY | — |
| P1 | Shared API layer & async action primitives | — | WIRE | P0 |
| P2 | Shared status vocabulary & page states | — | WIRE | P0 |
| P3 | Auth, route guards, navigation, demo access | — | VERIFY | P0 |
| S01 | Dashboard + My Dashboard | `#/dashboard`, `#/my-dashboard` | PARTIAL | P1, P2 |
| S02 | Profile | `#/profile` | VERIFY | P2 |
| S03 | Time Management | `#/time-management` | WIRE | P1, P2 |
| S04 | Task Box | `#/task-box` | PLANNED | P2 |
| S05 | Employees directory | `#/employees` | VERIFY | P2 |
| S06 | Calendar | `#/calendar` | PARTIAL | P1, P2 |
| S07 | HR Policies | `#/hr-policies` | PLANNED | P2 |
| S08 | Helpdesk | `#/helpdesk` | PLANNED | P2 |
| S09 | Org View | `#/org-view` | VERIFY | P2 |
| S10 | Settings + notification panel | `#/settings` | PLANNED | P2 |
| S11 | Login, demo access, Accept Invitation | `#/login`, `#/accept-invitation` | VERIFY | P3 |
| M01 | Manager — Team Overview | `#/team` | WIRE | P1, P2 |
| M02 | Manager — Team Calendar | `#/team-calendar` | WIRE | P1, P2 |
| M03 | Manager — Leave Approvals | `#/leave-approvals` | WIRE | P1, P2 |
| M04 | Manager — Attendance Exceptions | `#/attendance-exceptions` | WIRE | P1, P2 |
| M05 | Manager — Team Tasks | `#/team-tasks` | PLANNED | P2 |
| M06 | Manager — Team Reports | `#/team-reports` | PARTIAL | M01, M02 |
| H01 | HR — People Directory | `#/people-administration` | WIRE | P1, P2 |
| H02 | HR — Employee Records | `#/employee-records` | PARTIAL | H01 |
| H03 | HR — Attendance Administration | `#/attendance-administration` | WIRE | P1, P2 |
| H04 | HR — Employee Lifecycle | `#/employee-lifecycle` | PARTIAL | H01 |
| H05 | HR — Leave Policies | `#/leave-policies` | WIRE | P1, P2 |
| H06 | HR — Leave Adjustments | `#/leave-adjustments` | WIRE | P1, P2 |
| H07 | HR — Holiday Administration | `#/holiday-administration` | WIRE | P1, P2 |
| H08 | HR — Policies & Acknowledgments | `#/policy-administration` | PLANNED | P2 |
| H09 | HR — People Requests | `#/people-requests` | PLANNED | P2 |
| H10 | HR — People Reports | `#/people-reports` | PARTIAL | H01, H03, H06 |
| U01 | Support — Queue Inbox | `#/queues` | PLANNED | P2 |
| U02 | Support — My Assigned Tickets | `#/assigned-tickets` | PLANNED | P2 |
| U03 | Support — SLAs & Escalations | `#/escalations` | PLANNED | P2 |
| U04 | Support — Knowledge Base | `#/knowledge-base` | PLANNED | P2 |
| U05 | Support — Queue Analytics | `#/queue-analytics` | PLANNED | P2 |
| A01 | Admin — Accounts | `#/accounts` | VERIFY | P3 |
| A02 | Admin — Roles & Permissions | `#/roles-permissions` | VERIFY | P3 |
| A03 | Admin — Organization Configuration | `#/organization-configuration` | PARTIAL | P2 |
| A04 | Admin — Feature Flags | `#/feature-flags` | PLANNED | P2 |
| A05 | Admin — Integrations | `#/integrations` | PLANNED | P2 |
| A06 | Admin — Security Audit | `#/security-audit` | VERIFY | P2 |
| A07 | Admin — System Health | `#/system-health` | PLANNED | P2 |
| A08 | Admin — Fallback Leave Approvals | `#/fallback-leave-approvals` | WIRE | P1, P2 |
| Q01 | Cross-role end-to-end & dead-control sweep | all | VERIFY | all above |

---

# Phase 0 — Shared foundation

## P0 — Baseline control inventory and terminology lock

**Goal:** turn the audit into a checked-in, page-by-page control inventory with one data mode per control, and remove misleading demo banners from real pages.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 1–4.
- `docs/frontend-role-ui-spec.md` — Sections 5–7.
- `docs/permission-matrix-and-glossary.md` — Sections 1–4.
- `client/src/data/nav.js`, `client/src/App.jsx`, `client/src/components/SharedUI.jsx`.

**Scope:**
- Create `docs/ui-control-inventory.md` with columns: Route, Control, Data mode (WIRE/VERIFY/PARTIAL/PLANNED), Backend/RPC, Permission, Notes.
- Include every route in `nav.js`, every visible action on each page, and global controls (notifications, demo switcher).
- Lock canonical user-facing terms: “Leave request” (not “time off request”), “Attendance correction”, “Task”, “Ticket”, “Policy”.
- Remove `DemoBanner` from `Profile`, `Employees`, and `Org View`; keep it on pages that still show sample content, with page-specific wording.
- Add a short “Data mode” note to each page that remains mock.

**Out of Scope:**
- Rewiring page data.
- Changing routes or permissions.
- Backend/schema changes.
- Restyling.

**Done when:**
- `docs/ui-control-inventory.md` covers every visible route and control.
- No real-backed page says it is “not connected to a backend”.
- Sample pages clearly state what is sample.
- `pnpm build` passes.

---

## P1 — Shared API layer and async action primitives

**Goal:** add typed, thin client wrappers for every existing leave/attendance RPC and a single async-action pattern for loading, errors, and refresh.

**Read First:**
- `docs/attendance-leave-slice-contract.md` — Sections 4–6, 9.
- `docs/frontend-ui-audit.md` — Sections 1.2–1.3, 5.3.
- `supabase/migrations/010_attendance_leave.sql` — RPC signatures.
- `client/src/api/staff.api.js`, `client/src/hooks/useAsyncData.js`, `client/src/lib/supabase.js`.

**Scope:**
- Create `client/src/api/time.api.js` with wrappers for: `leave_catalog`, `my_leave_balances`, `employee_leave_balances`, `my_leave_requests`, `staff_leave_requests`, `create_leave_request`, `cancel_leave_request`, `decide_leave_request`, `pending_leave_approvals`, `team_leave_calendar`, `my_attendance`, `team_attendance`, `clock_attendance`, `request_attendance_correction`, `review_attendance_correction`, `add_leave_attachment`, `adjust_leave_balance`, `save_leave_type`, `save_leave_policy`, `save_holiday`, `save_shift`, `assign_shift`, `set_fallback_leave_approver`.
- Add a `useRpcAction` (or equivalent) that exposes `run`, `busy`, `error`, and `reset`, with plain-language error extraction from Supabase `message`/`details`.
- Add date/time formatting helpers for RPC payloads and display.
- Do not expose raw Supabase error text directly; map common `42501`, `22023`, and unique/duplicate cases.

**Out of Scope:**
- Page rewiring.
- New backend RPCs.
- Changing the existing `staff.api.js` behavior.
- Removing mock modules.

**Done when:**
- Every existing time/leave/attendance RPC has one wrapper with JSDoc-style argument names.
- A page can call `run(() => timeApi.clockAttendance(...))` and get consistent busy/error state.
- No new direct `supabase.rpc` calls are added outside `client/src/api/`.
- `pnpm build` passes.

---

## P2 — Shared status vocabulary and page states

**Goal:** replace ad-hoc status pills, blank screens, and “0 rows means broken” with one status/config vocabulary and shared loading/empty/error/planned/permission states.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 3.6.
- `docs/frontend-role-ui-spec.md` — Section 9.
- `client/src/components/SharedUI.jsx`, `client/src/components/StatusPill` (if present), `client/src/styles/global.css`.

**Scope:**
- Define canonical status maps for:
  - leave: `pending`, `approved`, `rejected`, `cancelled`
  - attendance correction: `pending`, `approved`, `rejected`, `cancelled`
  - employment: `pending_onboarding`, `active`, `suspended`, `terminated`
  - account: `invited`, `active`, `suspended`, `deactivated`
  - tasks: `open`, `in_progress`, `blocked`, `done`
  - tickets: `open`, `in_progress`, `waiting`, `escalated`, `resolved`, `closed`
  - priorities: `low`, `medium`, `high`, `urgent`
- Add shared components or helpers for `LoadingState`, `EmptyState`, `ErrorState`, `PlannedState`, `PermissionDeniedState`, and confirmation dialogs.
- Use text labels in addition to color; never rely on color alone.
- Pilot the components on Profile and Time Management only; do not rewrite every page here.

**Out of Scope:**
- Changing database enums.
- Restyling the whole app.
- Page-level data wiring.

**Done when:**
- One status map is imported anywhere a status pill is rendered.
- Planned pages can render a consistent “Not connected yet” state with a reason.
- Empty and error states are visually distinct.
- `pnpm build` passes.

---

## P3 — Auth, route guards, navigation, and demo access

**Goal:** verify that every route and navigation item is correctly permission-gated, that unauthorized users get an explanation rather than a blank page, and that demo access cannot leak into production.

**Read First:**
- `docs/identity-foundation.md`.
- `docs/RBAC.md`.
- `docs/permission-matrix-and-glossary.md` — Sections 4–6.
- `client/src/App.jsx`, `client/src/data/nav.js`, `client/src/components/ProtectedRoute.jsx`, `client/src/hooks/auth.hooks.jsx`, `client/src/data/demoAccess.js`.

**Scope:**
- Audit each route’s required permissions against `nav.js` and the SQL grants.
- Ensure hidden workspace routes are reachable only with both workspace and module capabilities.
- Add a clear `PermissionDeniedState` for authenticated users who lack a capability.
- Ensure `DemoBanner`/demo role switcher is DEV-only and cannot be enabled in production.
- Ensure the sidebar hides denied modules and the topbar role menu reflects real roles.
- Verify suspended/deactivated users lose access and see the correct message.

**Out of Scope:**
- Changing the permission model or role grants.
- Adding new workspaces.
- Redesigning the shell.

**Done when:**
- Each of the five roles sees only permitted navigation.
- Direct URL entry to a denied route shows an explanation, not a broken page.
- Demo access is unavailable in production builds.
- No route renders a workspace module without its workspace capability.
- `pnpm build` and `pnpm test:rbac` pass.

---

# Shared pages

## S01 — Dashboard + My Dashboard

**Goal:** replace mock dashboard widgets with real data where RPCs exist, and clearly mark the rest as unavailable instead of showing fabricated counts.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 1.2, 2.1, 3.10.
- `docs/frontend-role-ui-spec.md` — Section 6 (Dashboard, My Dashboard).
- `docs/execution-roadmap.md` — cards E6, C1.
- `client/src/pages/Dashboard/Dashboard.jsx`, `client/src/data/apps.js`, `client/src/data/requests.js`, `client/src/data/notifications.js`, `client/src/hooks/appData.hooks.jsx`.

**Scope:**
- Employee widgets:
  - leave balances from `my_leave_balances`
  - pending/upcoming leave from `my_leave_requests`
  - today’s clock state and attendance summary from `my_attendance`
  - holidays from `leave_catalog`
  - tasks: PLANNED — show `PlannedState` or a clearly labeled preview, not a fake count
- Manager widgets: pending approvals count from `pending_leave_approvals`; team exceptions from `team_attendance`.
- HR widgets: headcount from `staff_administration`; leave totals from `team_leave_calendar` where scoped.
- Support/Admin: do not invent ticket/health counts; show `PlannedState`.
- Request tiles: keep the customizer only if the selection persists in user preferences; otherwise remove the customizer and render only tiles that navigate somewhere real.
- Remove dead request types or convert them to disabled “Planned” chips.
- Replace the mock activity feed with real leave/task/ticket events where available; otherwise label it “No activity feed connected”.

**Out of Scope:**
- Building a dashboard RPC.
- Building tasks/tickets/policies backends.
- Redesigning the dashboard layout.

**Done when:**
- No dashboard number comes from a mock array unless the widget is visibly labeled “Sample”.
- The same leave balance shown here matches Time Management and `my_leave_balances` after refresh.
- Every request tile either navigates to a real page or is visibly unavailable.
- Role-specific widgets do not leak data across scopes.
- `pnpm build` passes.

---

## S02 — Profile

**Goal:** finalize the real profile page: correct identity display, accurate read-only employment data, and no misleading demo or unsupported edit promises.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 1.1.
- `docs/frontend-role-ui-spec.md` — Section 6 (Profile).
- `docs/identity-foundation.md`.
- `client/src/pages/Profile/Profile.jsx`, `client/src/api/auth.api.js`, `server/routes/profiles.routes.js`, SQL `my_staff_record`.

**Scope:**
- Remove `DemoBanner`.
- Show `employees.work_email` as “Work email”; keep auth email only if labeled “Sign-in email”.
- Keep display-name editing; ensure the topbar/avatar/name refresh immediately.
- Show read-only employment fields returned by `my_staff_record`; do not invent contact fields.
- Add an explicit “HR maintains employment details” note with no dead edit button.
- If `employee_private` is not returned by the RPC, do not promise personal-contact editing.
- Ensure save errors are plain-language and field-level validation is visible.
- Update the Helpdesk FAQ if it still claims Profile has a Personal Details/Contact editor (coordinate with S08).

**Out of Scope:**
- Extending `my_staff_record` or `employee_private`.
- Avatar upload.
- HR-side employee editing.

**Done when:**
- The page no longer claims to be sample data.
- Work email and sign-in email are clearly distinguished.
- Display-name edits persist and are visible without a full reload.
- No field implies editability that does not exist.
- `pnpm build` passes.

---

## S03 — Time Management

**Goal:** replace every sample leave/attendance value on the page with the existing `010` RPCs, including clock, history, balances, requests, attachments, corrections, and cancellation.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 1.2–1.3, 4 (Time Management rows).
- `docs/attendance-leave-slice-contract.md` — Sections 2, 5–9.
- `docs/frontend-role-ui-spec.md` — Section 6 (Time management).
- `docs/execution-roadmap.md` — cards E1–E5.
- `client/src/pages/TimeManagement/TimeManagement.jsx`, `client/src/data/timeManagement.js`, `client/src/api/time.api.js`, SQL `010`.

**Scope:**
- Clock card: real `clock_attendance` and `my_attendance`; show open/closed state, today’s punches, and approved-leave blocking errors.
- Attendance history: real events from `my_attendance`; derive daily rows; remove `ATTENDANCE_WEEK`/`ATTENDANCE_MONTH`.
- Corrections: real `request_attendance_correction`; show pending/approved/rejected status from the correction data.
- Leave balances: `my_leave_balances`; display hours, opening/used/pending; remove `LEAVE_BALANCES` and `QUICK_STATS`.
- Leave catalog: `leave_catalog`; remove hardcoded `LEAVE_TYPES`.
- Leave request: `create_leave_request`; support full-day and one-day half-day; show computed hours and validate before submit.
- Leave list: `my_leave_requests`; show status, hours, reason, decision reason, days, attachments.
- Cancellation: `cancel_leave_request` with mandatory reason; hide for non-pending unless backend permits.
- Attachments: `add_leave_attachment` after upload; if Storage is not configured, disable with an explicit explanation and do not fake a filename.
- Remove `addLeaveRequest`/`leaveRequests` from `appData` once the page no longer uses them.

**Out of Scope:**
- Manager approval UI (M03).
- HR adjustments (H06).
- New backend functions or schema.
- Payroll/overtime features.

**Done when:**
- Refresh preserves clock state, requests, balances, and corrections.
- A submitted request appears in Manager Leave Approvals for the correct approver.
- Approval/rejection changes the employee’s balance and status.
- `data/timeManagement.js` is no longer imported by Time Management.
- All RPC errors are readable and no local-only mutation remains.
- `pnpm build` passes.

---

## S04 — Task Box

**Goal:** make Task Box an honest, polished page: keep the task UI, remove fake persistence and dead priority/filter combinations, and clearly mark the feature as not connected until a task backend exists.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.2, 3.5, 4 (Task Box rows).
- `docs/frontend-role-ui-spec.md` — Section 6 (Task Box).
- `docs/execution-roadmap.md` — cards T1, T2, B1.
- `client/src/pages/TaskBox/TaskBox.jsx`, `client/src/data/tasks.js`, `client/src/hooks/appData.hooks.jsx`.

**Scope:**
- Keep the task list/detail layout and existing status/priority vocabulary as a **preview**.
- Remove `addTask`/`updateTask`/`reassignTask` local persistence.
- Add a clear `PlannedState`: “Task service is not connected yet. Preview only.”
- Disable Create, status changes, and assignment with explanatory text.
- Align priority options with display: include `Urgent` everywhere or remove it; do not ship a create option the filter cannot show.
- Remove stale completed-task counts if they are not real.
- Do not call tasks “tickets” anywhere.

**Out of Scope:**
- Adding a tasks table/RPC (separate backend prompt).
- Manager team task assignment (M05).
- Notifications for tasks.

**Done when:**
- No task action pretends to persist.
- The page is clearly labeled as a preview/unavailable feature.
- Status/priority vocabulary is internally consistent.
- `data/tasks.js` remains only as labeled preview data.
- `pnpm build` passes.

---

## S05 — Employees directory

**Goal:** finalize the real directory page and remove the inaccurate sample banner.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.3, 3.1.
- `docs/frontend-role-ui-spec.md` — Section 6 (Employees).
- `docs/permission-matrix-and-glossary.md` — directory scope rules.
- `client/src/pages/Employees/Employees.jsx`, `client/src/api/staff.api.js`.

**Scope:**
- Remove `DemoBanner`.
- Verify search, unit/department filter, and empty results against `staff_directory`.
- Show only work fields: name, job title, department, manager, work email.
- Add a selected-person detail panel if missing, using the same directory fields only.
- Add loading skeleton, empty-search state, and RPC error with retry.
- Ensure `teamOnly` uses the real team scope for managers and does not show other departments.
- Do not link to private HR data.

**Out of Scope:**
- Editing employees.
- Adding private fields.
- Building a new directory RPC.

**Done when:**
- The page is visibly real, not “sample data”.
- Search/filter/detail work against live records.
- A manager only sees direct reports in team mode.
- `pnpm build` passes.

---

## S06 — Calendar

**Goal:** remove fabricated employees/leave events and show only real holidays, the viewer’s own leave, and—when authorized—team leave.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.4, 3.2.
- `docs/frontend-role-ui-spec.md` — Section 6 (Calendar), Section 7.1 (Team Calendar).
- `docs/execution-roadmap.md` — card C1.
- `client/src/pages/Calendar/Calendar.jsx`, `client/src/data/calendarEvents.js`, SQL `leave_catalog`, `my_attendance`, `team_leave_calendar`.

**Scope:**
- Holidays from `leave_catalog`.
- Employee’s own approved/pending leave from `my_attendance`.
- Manager/HR team leave from `team_leave_calendar` (approved only), respecting scope.
- Remove `LEAVE_EVENTS`, `PH_HOLIDAYS` duplication, and fake birthday events unless a real birth-date source is exposed.
- Fix the `sick`-as-status error: `sick` is a leave type, not a status.
- Keep month/agenda views and selected-day detail; add loading/empty/error states.
- If personal events are not supported, remove the “personal event” legend/filter.

**Out of Scope:**
- Creating/editing events.
- Company-wide calendar for plain employees.
- New calendar backend.

**Done when:**
- The calendar shows only real data or an honest empty state.
- A manager sees approved direct-report leave with correct hours/dates.
- A plain employee cannot see unrelated employees’ leave.
- `data/calendarEvents.js` is no longer imported by Calendar.
- `pnpm build` passes.

---

## S07 — HR Policies

**Goal:** make the policy library a clearly labeled read-only content page; remove fake acknowledgment/download behavior until a policy backend exists.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.5, 4 (HR Policies rows).
- `docs/frontend-role-ui-spec.md` — Section 6 (HR Policies).
- `docs/execution-roadmap.md` — card B3.
- `client/src/pages/HRPolicies/HRPolicies.jsx`, `client/src/data/policies.js`.

**Scope:**
- Keep the policy list/detail/search UI.
- Label static content as sample policy content, or move it to a CMS-backed source if one exists.
- Remove or disable “Acknowledge” and “Download” unless they actually work.
- Remove fake effective dates/versions if they are not backed by data.
- Add an empty state for no policies and an error state for content loading.
- Ensure the page does not promise acknowledgment tracking.

**Out of Scope:**
- Building a policy table/RPC/acknowledgment system.
- Admin policy publishing (H08).
- Legal content authoring.

**Done when:**
- No button claims to acknowledge or download without a real action.
- Content is clearly labeled as sample if it is static.
- `pnpm build` passes.

---

## S08 — Helpdesk

**Goal:** remove the fake ticket lifecycle and make the employee Helpdesk an honest support entry point until the ticket backend exists.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 1.4, 3.4.
- `docs/frontend-role-ui-spec.md` — Section 6 (Helpdesk).
- `docs/execution-roadmap.md` — cards S1, B2.
- `client/src/pages/Helpdesk/Helpdesk.jsx`, `client/src/data/helpdesk.js`.

**Scope:**
- Keep the FAQ accordion; correct false claims about Profile contact editing and day-based balances.
- Remove local ticket creation or disable “New Ticket” with a clear “Ticket service is not connected yet” explanation.
- Remove the fake ticket list or label it as a read-only preview; do not imply these are the user’s real tickets.
- Do not discard the description field if the form remains visible.
- Align status/priority vocabulary with the canonical ticket vocabulary in P2.
- Add a proper empty state and “How to get help” fallback (e.g., contact address if available).

**Out of Scope:**
- Building a tickets table/RPC.
- Support queue pages (U01–U05).
- Notifications.

**Done when:**
- No ticket is created or persisted locally.
- Every visible control works or is disabled with a reason.
- FAQ no longer references nonexistent UI.
- `pnpm build` passes.

---

## S09 — Org View

**Goal:** verify and polish the real org chart built from `staff_directory`.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.6.
- `docs/frontend-role-ui-spec.md` — Section 6 (Org View).
- `client/src/pages/Organization/Organization.jsx`, `client/src/components/OrgChartView/*`, `client/src/utils/orgData.js`.

**Scope:**
- Verify hierarchy, search, department filter, expand/collapse, and selected-node detail against live data.
- Handle employees with no manager, empty departments, and cycles defensively.
- Remove any sample fallback records.
- Add loading/empty/error states and an accessible tree/list alternative.
- Ensure only directory fields are shown.

**Out of Scope:**
- Editing reporting lines (use Staff Administration).
- New org RPC.
- Drag-and-drop reorganization.

**Done when:**
- The chart renders only live directory records.
- Orphaned/cyclic managers do not break the page.
- Keyboard and screen-reader access work for expand/collapse and selection.
- `pnpm build` passes.

---

## S10 — Settings + notification panel

**Goal:** finalize preferences and notifications as clearly labeled device-only/planned features, removing fake security controls and backend claims.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.7, 2.13, 3.9.
- `docs/frontend-role-ui-spec.md` — Section 6 (Settings, Notifications).
- `docs/execution-roadmap.md` — card SET1.
- `client/src/pages/Settings/Settings.jsx`, `client/src/data/settings.js`, `client/src/hooks/appData.hooks.jsx`, notification components.

**Scope:**
- Keep notification and date/time preferences only if labeled “Saved on this device only”.
- Remove or disable security/session/theme controls that do nothing.
- If notification prefs are persisted to `localStorage`, show that explicitly and provide a reset.
- Topbar notifications: if no backend read RPC/policy, label the panel “Preview” and remove any claim of real-time delivery.
- Mark-all-read may remain local only if labeled; otherwise disable.
- Remove seeded `user_id: null` notifications or convert them to preview content.
- Do not show a fake unread count as if it came from the server.

**Out of Scope:**
- Building notification/preferences RPCs.
- Email/SMS delivery.
- Dark mode/theme implementation.

**Done when:**
- No setting claims server persistence when it uses `localStorage`.
- No security/session button is dead.
- Notification preview is clearly labeled.
- `pnpm build` passes.

---

## S11 — Login, demo access, Accept Invitation

**Goal:** verify the real auth/invitation flow and ensure demo conveniences cannot be mistaken for production behavior.

**Read First:**
- `docs/identity-foundation.md`.
- `docs/frontend-ui-audit.md` — Section 2.12.
- `client/src/pages/Login/Login.jsx`, `client/src/pages/Workspace/AcceptInvitation.jsx`, `client/src/data/demoAccess.js`, `client/src/hooks/auth.hooks.jsx`.

**Scope:**
- Verify login errors, loading, and redirect behavior.
- Verify invitation acceptance: password rules, expired/invalid invitation errors, verified-email requirement, and redirect to the correct landing page.
- Ensure the demo role switcher is hidden in production and clearly labeled in development.
- Ensure logout clears state and returns to login.
- Add accessible labels and autocomplete attributes.

**Out of Scope:**
- Changing Supabase Auth settings.
- Invitation email templates.
- New auth providers.

**Done when:**
- A valid invitation can be accepted end-to-end.
- An expired/invalid invitation shows a specific message.
- Demo access never appears in a production build.
- `pnpm build` passes.

---

# Manager workspace

## M01 — Team Overview

**Goal:** replace the mock `TEAM` roster with the real direct-report directory and real attendance/leave data.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.8, 3.1.
- `docs/frontend-role-ui-spec.md` — Section 7.1 (Team Overview).
- `docs/execution-roadmap.md` — cards M1, M2.
- `client/src/pages/Manager/ManagerPages.jsx`, `client/src/api/time.api.js`, `client/src/api/staff.api.js`.

**Scope:**
- Roster from `staff_directory(true)`.
- Today’s attendance from `team_attendance` (derive present/on-leave/exception).
- Pending leave count from `pending_leave_approvals`.
- Remove the mock `TEAM` constant and its names.
- Selected-person detail uses only real work/attendance fields.
- Add loading/empty/error and “no direct reports” states.

**Out of Scope:**
- Leave approval actions (M03).
- Editing team members.
- New manager RPC.

**Done when:**
- The roster matches the manager’s real direct reports.
- Attendance/leave statuses come from RPCs and survive refresh.
- No mock team names remain.
- `pnpm build` passes.

---

## M02 — Team Calendar

**Goal:** replace `TEAM_LEAVE_EVENTS` with real approved leave from `team_leave_calendar` plus real holidays.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.8.
- `docs/frontend-role-ui-spec.md` — Section 7.1 (Team Calendar).
- `docs/execution-roadmap.md` — card M3.
- `client/src/pages/Manager/ManagerPages.jsx`, `client/src/api/time.api.js`.

**Scope:**
- Approved direct-report leave from `team_leave_calendar`.
- Holidays from `leave_catalog`.
- Employee filter based on returned people, not mock names.
- Month/week view and selected-day list with hours/day portions.
- Empty state for no approved leave in range.
- Remove `TEAM_LEAVE_EVENTS`.

**Out of Scope:**
- Pending leave (belongs in approvals).
- Creating leave on behalf of employees.
- Company-wide calendar.

**Done when:**
- Only direct reports’ approved leave appears.
- Date-range changes refetch correctly.
- No mock employee names remain.
- `pnpm build` passes.

---

## M03 — Leave Approvals

**Goal:** make approve/reject real, with correct approver scope, mandatory rejection reasons, balance effects, and employee-visible status.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 1.3, 2.8.
- `docs/attendance-leave-slice-contract.md` — Sections 5–9.
- `docs/frontend-role-ui-spec.md` — Section 7.1 (Leave Approvals).
- `docs/execution-roadmap.md` — card M2.
- `client/src/pages/Manager/ManagerPages.jsx`, `client/src/api/time.api.js`, SQL `pending_leave_approvals`, `decide_leave_request`.

**Scope:**
- Pending queue from `pending_leave_approvals`.
- Detail shows employee, leave type, dates, total hours, reason, days, attachments.
- Approve calls `decide_leave_request(id, 'approved')`.
- Reject requires a reason (3–500 chars) and calls `decide_leave_request(id, 'rejected', reason)`.
- Remove the mock `INITIAL_APPROVALS` and local-only status mutation.
- Refresh after decision; show already-decided and insufficient-balance errors.
- Never render self-approval controls.

**Out of Scope:**
- Cancellation of approved leave (employee/HR flow).
- Fallback approvals (A08).
- Changing approval routing rules.

**Done when:**
- Decisions persist and disappear from the pending queue.
- Employee sees the new status and decision reason on Time Management.
- Balance decreases on approval.
- Rejection reason is stored and displayed.
- `pnpm build` passes.

---

## M04 — Attendance Exceptions

**Goal:** replace fake exception rows and the “both buttons resolve” bug with real attendance evidence and real correction review.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.8, 3.3.
- `docs/attendance-leave-slice-contract.md` — Sections 5–9.
- `docs/frontend-role-ui-spec.md` — Section 7.1 (Attendance Exceptions).
- `docs/execution-roadmap.md` — card M4.
- `client/src/pages/Manager/ManagerPages.jsx`, `client/src/api/time.api.js`, SQL `team_attendance`, `review_attendance_correction`.

**Scope:**
- Derive exception candidates (missing punch, late, leave conflict) from `team_attendance`.
- Correction queue: read `attendance_correction_requests` through the existing RLS policy (or a read RPC if one exists), scoped to direct reports.
- Approve calls `review_attendance_correction(id, 'approved')`.
- Reject requires a reason and calls `review_attendance_correction(id, 'rejected', reason)`.
- Removal of `INITIAL_EXCEPTIONS`/`INITIAL_CORRECTIONS`.
- Distinct success/error states for approve vs reject.

**Out of Scope:**
- Editing raw attendance events.
- HR-wide correction review.
- New exception rules/backends.

**Done when:**
- Approve and reject produce different, persisted outcomes.
- Rejection reason is mandatory and visible.
- Approved correction creates an attendance event through the RPC.
- No mock exception rows remain.
- `pnpm build` passes.

---

## M05 — Team Tasks

**Goal:** make the mock team-task board honest, align it with Task Box vocabulary, and remove fake reassignment.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.2, 3.5.
- `docs/frontend-role-ui-spec.md` — Section 7.1 (Team Tasks).
- `docs/execution-roadmap.md` — cards T1, T2, B1.
- `client/src/pages/Manager/ManagerPages.jsx`, `client/src/data/tasks.js`.

**Scope:**
- Label the board as a preview until a task backend exists.
- Remove local reassignment/status changes or disable them with an explanation.
- Use real direct-report names from `staff_directory(true)` for any assignee display.
- Remove `INITIAL_TEAM_TASKS` person names if they conflict with real reports.
- Add empty state and “task service not connected” message.

**Out of Scope:**
- Task backend/schema.
- Notifications.
- Cross-team assignment.

**Done when:**
- No reassignment pretends to persist.
- Assignee display does not use fictional employees.
- Page is clearly labeled preview-only.
- `pnpm build` passes.

---

## M06 — Team Reports

**Goal:** replace fabricated report figures with metrics derived from real team attendance/leave data, and clearly mark unavailable task/ticket metrics.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.8.
- `docs/frontend-role-ui-spec.md` — Section 7.1 (Team Reports).
- `docs/execution-roadmap.md` — cards M1–M3; section 7 Manager coverage.
- `client/src/pages/Manager/ManagerPages.jsx`, `client/src/api/time.api.js`.

**Scope:**
- Attendance rate, late count, and leave hours from `team_attendance` and `team_leave_calendar`.
- Date-range filter that refetches.
- Remove hardcoded chart values and mock percentages.
- Task completion metric: show `PlannedState` or remove until tasks backend exists.
- Export button: remove or disable with “Export not available yet”.

**Out of Scope:**
- New analytics RPC.
- Payroll/overtime metrics.
- CSV/PDF generation.

**Done when:**
- Every displayed metric is derived from real RPC data or labeled unavailable.
- Date range changes the numbers.
- No mock report constants remain.
- `pnpm build` passes.

---

# HR workspace

## H01 — HR People Directory

**Goal:** replace the mock `EMPLOYEES` list with the real HR staff administration data.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.9, 3.1.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (HR People Directory).
- `docs/execution-roadmap.md` — section 7 HR coverage; cards H1–H2.
- `client/src/pages/HR/HRPages.jsx`, `client/src/pages/Workspace/StaffAdministration.jsx`, SQL `staff_administration`.

**Scope:**
- Load employees/departments from `staff_administration`.
- Show employment status, account status, department, manager, job title, hire date, invitation state.
- Search/filter by name, department, status.
- Detail panel uses real fields only.
- If the role has `employee.update_employment`, link to the real edit flow in Accounts; otherwise render read-only.
- Remove `EMPLOYEES` mock constant.

**Out of Scope:**
- Duplicating StaffAdministration’s edit form.
- Private contact data not returned by the RPC.
- New HR RPC.

**Done when:**
- The directory shows real staff, including pending onboarding.
- Statuses map correctly to employment/account vocabularies.
- No mock employee names remain.
- `pnpm build` passes.

---

## H02 — Employee Records

**Goal:** build one real employee record view with employment, leave, and audit tabs, and remove fake tabs/actions.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 1.1, 2.9.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (Employee Records).
- `client/src/pages/HR/HRPages.jsx`, `client/src/pages/Workspace/StaffAdministration.jsx`, SQL `staff_administration`, `staff_leave_requests`, `employee_leave_balances`, `get_staff_audit`.

**Scope:**
- Employee selector from `staff_administration`.
- Employment tab: real record fields.
- Leave tab: `staff_leave_requests` and `employee_leave_balances`.
- Audit tab: real `get_staff_audit` rows if permitted.
- Documents tab: remove or show “Document storage not connected”.
- Edit affordance appears only with `employee.update_employment` and routes to the real editor.
- Remove mock record constants and fake document counts.

**Out of Scope:**
- Document upload/storage.
- Editing private contact data.
- New employee-record RPC.

**Done when:**
- All displayed tabs use real data or an honest planned state.
- Leave history/balance match the employee’s own view.
- No fake document/audit rows remain.
- `pnpm build` passes.

---

## H03 — HR Attendance Administration

**Goal:** replace mock attendance tables with real company-scoped attendance data.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 1.2, 2.9, 3.3.
- `docs/attendance-leave-slice-contract.md` — Sections 4–9.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (Attendance HR).
- `docs/execution-roadmap.md` — card H1.
- `client/src/pages/HR/HRPages.jsx`, `client/src/api/time.api.js`, SQL `team_attendance`.

**Scope:**
- Load company attendance via `team_attendance` with HR scope.
- Filters: employee, date range, department (if returned/derivable).
- Show punch events and derived daily summary; do not invent late/overtime rules beyond visible evidence.
- Correction requests: show status if readable; link to manager review where appropriate.
- Export: remove or disable until real.
- Remove mock attendance constants.

**Out of Scope:**
- Editing punches.
- Payroll deductions.
- New company-wide attendance RPC.

**Done when:**
- HR sees real active employees and events for the selected range.
- No mock rows or hardcoded totals remain.
- Correction status is read-only and accurate.
- `pnpm build` passes.

---

## H04 — Employee Lifecycle

**Goal:** replace fake lifecycle status moves with the real invitation/access controls, and clearly mark unsupported employment-status transitions.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.9, 2.11.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (Onboarding & Offboarding).
- `docs/identity-foundation.md`.
- `docs/execution-roadmap.md` — section 7 HR coverage; card H7 for the request placeholder boundary.
- `client/src/pages/HR/HRPages.jsx`, `client/src/pages/Workspace/StaffAdministration.jsx`, SQL `staff_administration`, `request_staff_invitation`, `set_staff_access`.

**Scope:**
- Pipeline columns derived from real `employment_status`/`account_status`/`invitation_state`.
- Actions: request account (`request_staff_invitation`), suspend/reactivate/deactivate (`set_staff_access`) when permitted.
- Remove local card moves and fake effective dates.
- If hiring/termination status transitions are not exposed by an RPC, show them as unavailable with an explanation.
- Link to the real staff editor for department/manager/job changes.

**Out of Scope:**
- New lifecycle RPC.
- Offboarding checklists/documents.
- Changing employment status directly in SQL.

**Done when:**
- Cards reflect real statuses and invitation states.
- Available actions persist and refresh the board.
- Unsupported transitions are visibly disabled with a reason.
- `pnpm build` passes.

---

## H05 — Leave Policies

**Goal:** wire the leave type and policy editor to the real `save_leave_type` / `save_leave_policy` RPCs and `leave_catalog` reads.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.9, 3.2.
- `docs/attendance-leave-slice-contract.md` — Sections 2, 4.2, 6.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (Leave Policies).
- `docs/execution-roadmap.md` — card H3.
- `client/src/pages/HR/HRPages.jsx`, `client/src/api/time.api.js`, SQL `leave_catalog`, `save_leave_type`, `save_leave_policy`.

**Scope:**
- List leave types/policies from `leave_catalog`.
- Create/update leave type via `save_leave_type` (code, name, paid, attachment rule).
- Create/update policy via `save_leave_policy` (accrual, cap, carryover, negative allowance, effective dates).
- Hours-only display; no days.
- Show which fields are active vs historical policy versions.
- Remove unwired inputs and local Save behavior.
- Validate dates/numbers before submit; show RPC errors.

**Out of Scope:**
- Accrual jobs.
- Deleting leave types.
- Employee balance seeding.

**Done when:**
- Save persists and survives refresh.
- The employee leave catalog reflects active types.
- Invalid policy fields produce readable errors.
- No local-only policy state remains.
- `pnpm build` passes.

---

## H06 — Leave Adjustments

**Goal:** wire balance adjustments to `adjust_leave_balance` and show before/after balances for the selected employee.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.9 (Leave Adjustments bug).
- `docs/attendance-leave-slice-contract.md` — Sections 4.2, 6.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (Leave Adjustments).
- `docs/execution-roadmap.md` — card H4.
- `client/src/pages/HR/HRPages.jsx`, `client/src/api/time.api.js`, SQL `adjust_leave_balance`, `employee_leave_balances`.

**Scope:**
- Employee selector from `staff_administration`.
- Leave type selector from `leave_catalog`.
- Current balance from `employee_leave_balances(employee_id)`.
- Submit signed hours + mandatory reason via `adjust_leave_balance`.
- After submit, refetch the selected employee’s balance and show before/after.
- Fix the bug where “before” comes from the last global ledger row.
- Show adjustment history if readable; otherwise show the new ledger entry only after refresh.

**Out of Scope:**
- Bulk adjustments.
- Accrual/carryover jobs.
- New ledger RPC.

**Done when:**
- Adjustment persists and appears in the employee’s balance.
- Before/after always belongs to the selected employee/type.
- Reason is mandatory and validated.
- No local ledger constants remain.
- `pnpm build` passes.

---

## H07 — Holiday Administration

**Goal:** wire the holiday list/add form to real holidays and `save_holiday`.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.9, 4 (Holiday row).
- `docs/attendance-leave-slice-contract.md` — Sections 4, 6.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (Holiday Calendar).
- `docs/execution-roadmap.md` — card H5.
- `client/src/pages/HR/HRPages.jsx`, `client/src/api/time.api.js`, SQL `leave_catalog`, `save_holiday`.

**Scope:**
- List holidays from `leave_catalog`, sorted by date, with year filter.
- Add/update holiday via `save_holiday` (date, name, paid flag).
- Refresh after save; handle duplicate date by updating, not erroring silently.
- Remove local Add Holiday state and dead Save.
- Show paid/unpaid labels and an empty state.

**Out of Scope:**
- Holiday deletion.
- Recurring holidays.
- Shift management (separate backend/UI card if needed).

**Done when:**
- Add Holiday persists and appears in the list and Calendar.
- Duplicate-date behavior is clear.
- No local holiday array remains on this page.
- `pnpm build` passes.

---

## H08 — Policies & Acknowledgments

**Goal:** remove the fake publish/archive/acknowledgment workflow and make this a clearly labeled planned feature.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.5, 2.9, 4.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (Policies & Acknowledgments).
- `docs/execution-roadmap.md` — card B3.
- `client/src/pages/HR/HRPages.jsx`, `client/src/data/policies.js`.

**Scope:**
- Keep the policy version/audience/acknowledgment layout as a preview.
- Remove or disable Publish/Archive; no `setItems(prev => prev)` no-ops.
- Label sample acknowledgment counts as sample.
- Add `PlannedState` explaining that policy publishing/acknowledgment is not connected.
- Do not duplicate the employee HR Policies page content source; share it if practical.

**Out of Scope:**
- Policy backend/schema.
- Document storage.
- Legal review workflow.

**Done when:**
- No publish/archive control pretends to work.
- Sample counts are labeled.
- Page clearly states the feature is planned.
- `pnpm build` passes.

---

## H09 — People Requests

**Goal:** replace the fake HR request queue with an honest planned/empty state; do not invent a workflow.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.9.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (HR Requests).
- `docs/execution-roadmap.md` — card H7.
- `client/src/pages/HR/HRPages.jsx`.

**Scope:**
- Remove local request rows and fake status changes.
- Render `PlannedState` or an empty queue with “HR request workflow is not connected yet”.
- If a real request source exists (e.g., leave requests), link to it instead of duplicating.
- Remove detail/action controls that do nothing.

**Out of Scope:**
- Building an HR request backend.
- Adding new request types.
- Notifications.

**Done when:**
- No fake request is created or moved.
- The page states what is unavailable and where related real workflows live.
- `pnpm build` passes.

---

## H10 — People Reports

**Goal:** derive HR reports from real staff/attendance/leave RPCs and remove fabricated charts.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.9.
- `docs/frontend-role-ui-spec.md` — Section 7.2 (HR Reports).
- `client/src/pages/HR/HRPages.jsx`, `client/src/api/staff.api.js`, `client/src/api/time.api.js`.

**Scope:**
- Headcount by department/status from `staff_administration`.
- Leave hours by type from `team_leave_calendar` within HR scope.
- Attendance totals from `team_attendance`.
- Date/department filters that refetch.
- Remove hardcoded turnover/headcount percentages.
- Turnover metric: show `PlannedState` until termination history is exposed.
- Export: remove or disable.

**Out of Scope:**
- New analytics RPC.
- Payroll cost reports.
- CSV/PDF generation.

**Done when:**
- Every number is real or labeled unavailable.
- Filters change the data.
- No mock chart constants remain.
- `pnpm build` passes.

---

# Support workspace

## U01 — Queue Inbox

**Goal:** make the support queue an honest preview: local search/selection may stay, but no dead assignment and no fake persistence.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 1.4, 3.4.
- `docs/frontend-role-ui-spec.md` — Section 7.3 (Queue Inbox).
- `docs/execution-roadmap.md` — cards S1, B2.
- `client/src/pages/Support/SupportPages.jsx`, `client/src/data/helpdesk.js`.

**Scope:**
- Keep queue tabs/search/selection over labeled sample tickets.
- Remove or disable “Assign to me”; no handler means no button.
- Remove fake SLA timers/counts or label them sample.
- Add `PlannedState` explaining the ticket backend is not connected.
- Align status/priority vocabulary with P2.
- Do not show employee Helpdesk tickets as if they were real queue rows.

**Out of Scope:**
- Ticket backend/RPC.
- Assignment/status mutations.
- Notifications.

**Done when:**
- No dead assignment control remains.
- Sample queue is clearly labeled.
- Page states the feature is not connected.
- `pnpm build` passes.

---

## U02 — My Assigned Tickets

**Goal:** remove dead status/note controls and make the assigned-ticket view honest.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 1.4.
- `docs/frontend-role-ui-spec.md` — Section 7.3 (My Assigned Tickets).
- `docs/execution-roadmap.md` — card B2.
- `client/src/pages/Support/SupportPages.jsx`.

**Scope:**
- Keep the assigned-list/thread layout as labeled preview.
- Remove or disable “Update Status” and the internal-note textarea; do not render an input that discards text.
- Remove fake timestamps/requester identities that imply real data.
- Add `PlannedState` and empty state.
- If an internal note is shown, make it read-only preview text.

**Out of Scope:**
- Ticket backend/RPC.
- Internal-note permissions.
- Notifications.

**Done when:**
- No control discards user input.
- No status change pretends to persist.
- Preview is clearly labeled.
- `pnpm build` passes.

---

## U03 — SLAs & Escalations

**Goal:** remove fabricated SLA/escalation interactivity and present a clear planned state or labeled sample.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 1.4.
- `docs/frontend-role-ui-spec.md` — Section 7.3 (SLAs & Escalations).
- `client/src/pages/Support/SupportPages.jsx`.

**Scope:**
- Label metrics/rows as sample if kept.
- Remove escalation reason/action controls that do not persist.
- Add `PlannedState` explaining SLA computation requires the ticket backend.
- Do not show “Breaching/Breached” as live if it is derived from static strings.

**Out of Scope:**
- SLA rules engine.
- Ticket backend.
- Notifications.

**Done when:**
- No live SLA claim is made without real data.
- No dead escalation control remains.
- `pnpm build` passes.

---

## U04 — Knowledge Base

**Goal:** keep the readable article library but remove fake editing/publishing and make sample status clear.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 1.4.
- `docs/frontend-role-ui-spec.md` — Section 7.3 (Knowledge Base).
- `docs/execution-roadmap.md` — card B2 for the knowledge/ticket backend boundary.
- `client/src/pages/Support/SupportPages.jsx`.

**Scope:**
- Keep article list/search/detail.
- Remove or disable “Edit article” unless a real knowledge backend exists.
- Label `Published/Draft` as sample status or remove it.
- Add empty/no-results state.
- Share policy content only if a real source exists; otherwise keep separate sample labels.

**Out of Scope:**
- Knowledge backend/editor.
- Versioning/audience rules.
- Ticket linking.

**Done when:**
- Search works; no fake edit persists.
- Sample status is labeled.
- `pnpm build` passes.

---

## U05 — Queue Analytics

**Goal:** remove hardcoded analytics and present a clear planned/empty state.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 1.4.
- `docs/frontend-role-ui-spec.md` — Section 7.3 (Queue Analytics).
- `docs/execution-roadmap.md` — card B2 for the ticket backend boundary.
- `client/src/pages/Support/SupportPages.jsx`.

**Scope:**
- Remove hardcoded charts/metrics or label every figure as sample.
- Add `PlannedState` explaining analytics require the ticket backend.
- Remove date filters that do not change data.
- Keep layout if useful, but no fake live numbers.

**Out of Scope:**
- Analytics RPC.
- Ticket backend.
- Export.

**Done when:**
- No chart implies live data.
- No filter control is dead.
- `pnpm build` passes.

---

# System Administration

## A01 — Accounts

**Goal:** verify and polish the real staff administration page: create/edit/invite/access flows, immutable work email, and clear status semantics.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.11.
- `docs/identity-foundation.md`.
- `docs/frontend-role-ui-spec.md` — Section 7.4 (Accounts).
- `client/src/pages/Workspace/StaffAdministration.jsx`, SQL `staff_administration`, `save_staff_record`, `set_staff_access`, `request_staff_invitation`.

**Scope:**
- Verify list, search, create, edit, department creation, invitation request, access transitions.
- Clearly distinguish `employment_status` from `account_status`.
- Keep work email read-only when editing; explain why.
- Require a change reason where the RPC requires it.
- Show invitation state and next action.
- Add loading/empty/error states; disable actions the user lacks.
- Remove any local-only employee rows.

**Out of Scope:**
- Changing save_staff_record field list.
- Email changes/identity reconciliation.
- Bulk import.

**Done when:**
- All actions call real RPCs and survive refresh.
- Work email cannot be changed accidentally.
- Permission-denied actions are not rendered.
- `pnpm build` passes.

---

## A02 — Roles & Permissions

**Goal:** verify the real role/permission administration, including last-admin protection and audit feedback.

**Read First:**
- `docs/RBAC.md`.
- `docs/permission-matrix-and-glossary.md`.
- `docs/frontend-ui-audit.md` — Section 2.11.
- `client/src/pages/Workspace/RoleAdministration.jsx`, SQL `get_access_audit`, `get_staff_audit`.

**Scope:**
- Verify role list, permission grid, assignment/removal, effective dates, and audit entries.
- Ensure capability codes are shown, not just role names.
- Show last-admin/self-demotion errors clearly.
- Add confirmation for destructive grants.
- Remove fake toggles or optimistic states that do not refresh.

**Out of Scope:**
- Changing role model/permission grants.
- New capabilities.
- Break-glass.

**Done when:**
- Every grant/revoke persists and is audited.
- Last-admin protection is visible and enforced.
- `pnpm build` and `pnpm test:rbac` pass.

---

## A03 — Organization Configuration

**Goal:** wire what the backend supports (department creation) and make unsupported company-level settings honest.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.11.
- `docs/frontend-role-ui-spec.md` — Section 7.4 (Organization Configuration).
- `docs/execution-roadmap.md` — card A2.
- `client/src/pages/Admin/AdminPages.jsx`, SQL `create_department`.

**Scope:**
- List departments from `staff_administration`.
- Create department via `create_department`.
- If the admin lacks `employee.update_employment`, show a permission-specific read-only state; do not bypass the RPC check.
- Company name/timezone/logo: if no RPC exists, disable Save and explain “Company settings are not connected”.
- Remove “Save (local)” and any local organization state.
- Add validation and duplicate-name errors.

**Out of Scope:**
- Editing/deleting departments (no RPC).
- Company branding upload.
- Multi-company switching.

**Done when:**
- Department creation persists.
- Unsupported settings are visibly disabled, not falsely saved.
- No local config object remains.
- `pnpm build` passes.

---

## A04 — Feature Flags

**Goal:** remove non-functional toggles and present feature flags as a planned capability.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.11.
- `docs/frontend-role-ui-spec.md` — Section 7.4 (Feature Flags).
- `docs/execution-roadmap.md` — card A2.
- `client/src/pages/Admin/AdminPages.jsx`.

**Scope:**
- Label existing flags as sample.
- Remove toggles that do not persist or affect behavior.
- Add `PlannedState` explaining flag management is not connected.
- Do not imply any flag currently controls a feature.

**Out of Scope:**
- Feature flag backend.
- Flag evaluation.
- Rollout controls.

**Done when:**
- No toggle pretends to change system behavior.
- Page clearly states the feature is planned.
- `pnpm build` passes.

---

## A05 — Integrations

**Goal:** keep integration cards as read-only placeholders and remove any fake connect/configure affordance.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.11.
- `docs/frontend-role-ui-spec.md` — Section 7.4 (Integrations).
- `docs/execution-roadmap.md` — card A2.
- `client/src/pages/Admin/AdminPages.jsx`.

**Scope:**
- Label cards as unavailable/not configured.
- Remove connect/disconnect/config buttons that do nothing.
- Never render secrets, tokens, or fake endpoints.
- Add an empty state and a “No integrations available” explanation.

**Out of Scope:**
- OAuth/connection backend.
- Secret storage.
- Integration-specific configuration.

**Done when:**
- No card implies a working connection.
- No secret-shaped placeholder is rendered.
- `pnpm build` passes.

---

## A06 — Security Audit

**Goal:** verify and polish the real audit page; keep it strictly read-only.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.11.
- `docs/frontend-role-ui-spec.md` — Section 7.4 (Security Audit).
- `client/src/pages/Workspace/AccessAudit.jsx` or the Admin audit page, SQL `get_access_audit`, `get_staff_audit`.

**Scope:**
- Verify actor, action, entity, before/after, reason, timestamp, and filters.
- Merge role/staff audit sources correctly and de-duplicate.
- Add loading/empty/error states.
- Ensure no edit/delete affordance exists.
- Format timestamps in company timezone.

**Out of Scope:**
- Audit export.
- Retention jobs.
- New audit events.

**Done when:**
- Audit rows are real and read-only.
- Filters work and empty results are clear.
- No mutation control exists.
- `pnpm build` passes.

---

## A07 — System Health

**Goal:** remove fabricated health statuses or clearly label them as sample; no fake “operational” claims.

**Read First:**
- `docs/frontend-ui-audit.md` — Section 2.11.
- `docs/frontend-role-ui-spec.md` — Section 7.4 (System Health).
- `docs/execution-roadmap.md` — card A2.
- `client/src/pages/Admin/AdminPages.jsx`.

**Scope:**
- If no live health endpoint exists, label every card as sample and add `PlannedState`.
- Remove refresh/run-check buttons that do nothing.
- Do not show green “Operational” badges without a real check.
- Keep layout if useful.

**Out of Scope:**
- Health-check backend.
- Incident management.
- Worker/job monitoring.

**Done when:**
- No live status is claimed without a real source.
- No dead refresh/check control remains.
- `pnpm build` passes.

---

## A08 — Fallback Leave Approvals

**Goal:** wire fallback approver configuration to `set_fallback_leave_approver` and make the approval inbox real or clearly separate.

**Read First:**
- `docs/frontend-ui-audit.md` — Sections 2.11, 1.3.
- `docs/attendance-leave-slice-contract.md` — Sections 3, 6.
- `docs/frontend-role-ui-spec.md` — Section 7.4 (Fallback Leave Approvals).
- `docs/execution-roadmap.md` — cards H6, A1.
- `client/src/pages/Admin/AdminPages.jsx`, SQL `set_fallback_leave_approver`, `pending_leave_approvals`.

**Scope:**
- Select an active employee from `staff_administration`.
- Save via `set_fallback_leave_approver`; show success/error.
- Show the current fallback if readable; otherwise show “Set, but current value is not exposed”.
- Remove local-only fallback state.
- If the page also shows fallback approvals, use `pending_leave_approvals` with `leave.approve_fallback`; do not reuse Manager mock data.

**Out of Scope:**
- Changing approval routing rules.
- New fallback RPC.
- Manager approval UI duplication.

**Done when:**
- Saving the fallback approver persists and is audited.
- No local fallback state remains.
- Any approval inbox is real and scoped.
- `pnpm build` passes.

---

# Final pass

## Q01 — Cross-role end-to-end and dead-control sweep

**Goal:** prove the finalized UI works across roles and remove every remaining dead control, fake persistence path, and orphan mock import.

**Read First:**
- `docs/frontend-ui-audit.md` — entire document.
- `docs/ui-control-inventory.md` from P0.
- `docs/frontend-role-ui-spec.md` — Sections 5–7.
- `docs/permission-matrix-and-glossary.md` — Sections 5–7.
- `docs/activity-log.md`.

**Scope:**
- Run the full leave flow: Employee submits → Manager approves → balance updates → employee history/calendar/dashboard reflect it → HR sees it.
- Run rejection with reason; verify reason and status everywhere.
- Run half-day leave; verify hours.
- Run correction request → manager review → attendance event.
- Run HR adjustment; verify employee balance.
- Run holiday creation; verify calendar/catalog.
- Run staff invitation → accept → access; verify account/employment status.
- Check every workspace as each of the five roles; verify navigation and direct-URL denial.
- Sweep for dead buttons (`onClick` absent), `setItems(prev => prev)`, local-only saves, ignored textareas, and fake status transitions.
- Sweep imports: no page imports a mock module for data now covered by an RPC.
- Remove unused mock modules only after a repo-wide import check.
- Update `docs/ui-control-inventory.md` to mark every control final.
- Append a completion entry to `docs/activity-log.md`.

**Out of Scope:**
- New features.
- Backend/schema changes.
- Major visual redesign.
- Performance work beyond obvious regressions.

**Done when:**
- The leave/attendance/correction/holiday/invitation flows persist and reflect across roles.
- Every visible control either works or is disabled with a reason.
- No page claims to be real when it is sample, or sample when it is real.
- `pnpm build` and `pnpm test:rbac` pass.
- The control inventory has no unresolved WIRE items for pages with existing RPCs.
- The activity log records the final state and any remaining PLANNED pages.

---

## Suggested execution order

1. **P0 → P1 → P2 → P3**
2. **S02 Profile → S03 Time Management → M03 Leave Approvals → M01/M02/M04 → H03/H05/H06/H07/A08**
3. **S01 Dashboard → S06 Calendar → H01/H02/H04/H10 → M06**
4. **S05 Employees → S09 Org View → A01/A02/A06**
5. **S04/S07/S08/S10/S11 and the Support/Admin PLANNED pages**
6. **Q01**

This order wires the real leave/attendance spine first, then the dashboards and reports that depend on it, then the honest planned pages.

---

## Backend follow-ups (not part of these prompts)

If the team wants to turn the PLANNED pages into working features, create separate prompts from `frontend-ui-audit.md` §5 for:

- Tasks table/RPCs (Task Box, Team Tasks, task metrics)
- Tickets table/RPCs (Helpdesk, Support queues, SLA, analytics)
- Policies/acknowledgments
- Notifications/preferences RPCs
- Company/organization configuration
- Feature flags/integrations/health

Do not smuggle these into page prompts. Keep the frontend honest until the backend contract exists.
