# Nexus UI control inventory

**P0 baseline · 20 December 2026 · Source inspection only.** This describes the current checkout. The [roadmap](execution-roadmap.md#flow-inventory) defines approved outcomes and route gates. Use each ID to find its [execution card](prompt/frontend-first-ui-completion-prompts.md). No browser, database, build or deployment result is implied.

| Label | Meaning |
|---|---|
| REAL | Working client behavior or a call to an existing service. A working filter does not make its input records live. |
| SAMPLE | Hardcoded business records, imported fixtures or changes held in component or provider memory. |
| DEMO-ONLY | Depends on the fictional identity, tab session, simulated operations or alternate service path. |
| DEAD | Unreachable branch, unused control, inert action or discarded value. Preserve security and service code even where its caller is currently unreachable. |

Paths below are relative to `client/src/` unless marked repository-root. The same controls can have different classifications in different branches. Control groups with identical behavior share a row. **KEEP** means the existing functionality must survive cleanup.

## Entry, enforcement and recovery

| Entry or control | Current behavior | Source |
|---|---|---|
| F01 · empty hash and `#/login` | REAL KEEP. Empty hash selects login. Public-only guard redirects authenticated users to an exact permitted return target or home. Email, password, submit, busy and error states use Auth. Forgot opens a mail link. | `hooks/useNavigation.js`, `pages/Login/Login.jsx`, `components/ProtectedRoute/ProtectedRoute.jsx`, `api/auth.api.js` |
| F01 · alternate entry | DEMO-ONLY. Development persona dropdown and Open isolated demo bypass normal session selection. Six identities include a multi-role example. | `pages/Login/Login.jsx`, `data/demoMode.js`, `data/demoAccess.js`, `data/demoPersonas.js` |
| F01 · sign-out and refresh | REAL KEEP. Logout handles failure. Auth changes, focus and one-minute refresh resolve current permissions. User changes clear identity-bound navigation state. DEMO-ONLY sign-out instead exits the persona. | `hooks/auth.hooks.jsx`, `layouts/DashboardLayout/DashboardLayout.jsx` |
| F02 · `#/accept-invitation` | REAL KEEP. Separate onboarding branch shows verification guidance, password, ownership checkbox, submit, busy, failure and sign-out. Auth password update precedes `accept_staff_invitation`. DEMO-ONLY refusal branch. | `App.jsx`, `pages/Workspace/AcceptInvitation.jsx`, `api/staff.api.js` |
| F03 · authentication and child guards | REAL KEEP. Loading prevents premature private UI. Anonymous users return to login. Invalid or missing grants, access failures and forbidden children have distinct handling. Retry and sign-out remain available when applicable. | `App.jsx`, `components/ProtectedRoute/ProtectedRoute.jsx`, `utils/access.js`, repository-root `shared/authorization.js` |
| F03 · 404 and recovery | REAL KEEP. Unknown hashes reach NotFound after authentication. Error pages use permitted links, last valid route, back, home, login and reload as appropriate. Render faults use the error boundary. | `pages/ErrorPage/ErrorPage.jsx`, `pages/ErrorPage/errorContent.js`, `components/ErrorBoundary/ErrorBoundary.jsx`, `main.jsx` |
| Registered fallback | REAL KEEP. `PageStub` handles a registered page missing its component. All current entries have mappings. Several mapped pages still use samples. | `App.jsx` → `RouteContent`, `pages/PageStub/PageStub.jsx` |

## Shared shell

**Evidence** in `layouts/DashboardLayout/DashboardLayout.jsx`, `hooks/workspace.hooks.js`, `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `data/nav.js`, `components/SharedUI.jsx` and `hooks/useModalDialog.js`.

| Card and control | Classification and behavior |
|---|---|
| F03 · sidebar, tool links, active indicator, breadcrumbs, brand, skip link | REAL KEEP. Nine primary entries and 31 hidden entries. Authorized workspace links use their registered feature hashes. Active route, current workspace and main focus track navigation. |
| F03 · desktop collapse, mobile drawer, close, Escape, focus return, resize | REAL KEEP. The drawer uses modal focus handling and closes on navigation or breakpoint change. |
| F03 · sidebar and home workspace selects, employee shortcut | REAL KEEP. Both selectors use permitted workspaces and the tab preference. Selecting a workspace cannot create grants. The employee shortcut requires `dashboard.read`. |
| F03 · persona selector, reset dialog, exit, notices, fictional header and sidebar modes | DEMO-ONLY. Development mode can replace the current identity, reset the tab state or restore live sign-in. `App.jsx` also handles a broken simulated session. |
| F03 · profile menu, keyboard navigation, profile and settings links, logout | REAL KEEP. Links check `profile.self` and `preferences.self` separately. Logout has busy and retry behavior. The fictional identity and exit labels are DEMO-ONLY. |
| F04 · page search, Ctrl/Cmd+K, arrows, Enter, Escape, outside click | REAL KEEP. Results filter the permission registry, including eligible hidden tools. No matches and retained query are supported. |
| F04 · people search, details, retry and Open employee directory | REAL KEEP. `directory.read` gates lazy `getDirectory()` and work-safe detail. The link opens the directory without a selected record. Alternate people supplied by `demo.select` are DEMO-ONLY. |
| F05 · bell visibility and settings link | REAL KEEP. `notification.read` gates the bell and `preferences.self` gates settings. |
| F05 · badge, rows, relative times, read state, mark-all, reload | SAMPLE. The live provider imports `data/notifications.js`. Row and mark-all clicks update memory only. DEMO-ONLY operations persist read flags per persona. No entity navigation is implemented. |
| Tables, loading, empty/error feedback, retry, detail panels, cancel, confirmation, focus handling | REAL KEEP. `DataTable`, `DetailPanel`, `ConfirmDialog` and `useModalDialog` are reusable. Callback persistence depends on the caller. Fictional dialog notices are DEMO-ONLY. |
| Headers, metrics, empty states, filters, icons and logo | REAL presentation. `components/Icon/Icon.jsx` and `components/NexusLogo/NexusLogo.jsx` do not supply business records. `StatusBadge`, `FormField` and `WorkspaceSwitcher` have no active JSX consumer in the routed UI. Their unmounted uses are DEAD. |
| `DemoBanner` and `RoleSwitcher` | DEMO-ONLY infrastructure. `DemoBanner` also labels samples inside the normal session. The actual branch follows `demoRole` and ignores historical `mode` props. `RoleSwitcher` itself is unused. The live workspace selectors are separate. |

## Employee controls

| Flow and path | Current controls, records and limitations |
|---|---|
| E01 · `#/dashboard`, `#/my-dashboard` · `pages/Dashboard/Dashboard.jsx` | REAL KEEP workspace selection and same employee dashboard component. REAL shortcut navigation and View Policies. `data/apps.js` lists eight hardcoded links without per-tile permission filtering. Route guards still apply. |
| E01 · clock and daily focus | REAL current time and date. SAMPLE fixed shift, progress, local clock buttons, timestamps and hardcoded company highlight. `hooks/useClock.js` creates a separate punch state on each mount. `data/shift.js` fixes the shift. |
| E01 · requests and upcoming tabs | SAMPLE pending badge from provider requests, event tabs from `data/calendarEvents.js`, and temporary customization. View All, search, toggle, cancel and save only affect the local selection. `data/requests.js` maps leave, check-in and attendance to Time Management and helpdesk to Helpdesk. The other ten catalog entries are DEAD as workflows. `REQUEST_TILES` is unused. |
| E02 · `#/profile` · `pages/Profile/Profile.jsx` | REAL KEEP account identity, portal roles and `LiveEmployment` via `my_staff_record`. The live Edit profile button is disabled. `api/auth.api.js` retains a restricted update method with no current page caller. Keep the service. |
| E02 · private editor | DEMO-ONLY. Phone, address, pronouns, birth date, emergency details, dialog save, cancel and success notice read the fictional store. No live private editor or active display-name form exists here. |
| E03 · `#/employees` · `pages/Employees/Employees.jsx` | REAL KEEP `getDirectory`, search by name or position, department chips, reset, details, close, work mail link and no-match states. DEMO-ONLY alternate directory and email-as-text branch. |
| E04 · `#/org-view` · `pages/Organization/Organization.jsx`, `components/OrgChartView/OrgChartView.jsx` | REAL KEEP `getDirectory`, count summaries, search/clear, chart, tree, list, collapse/expand, work mail and print. `utils/staff-tree.js` and `utils/orgData.js` retain cycles and orphan warnings. DEMO-ONLY session subscription and email variant. |
| E05 · `#/time-management` · `pages/TimeManagement/TimeManagement.jsx` | SAMPLE `ClockCard` punches, in/out, quick stats, weekly/monthly chart, tooltip data, legend, metrics and history use `hooks/useClock.js` and `data/timeManagement.js`. No attendance RPC is called. |
| E06 · same page, `CorrectionForm` | SAMPLE date, punch type, time, reason, validation and submit. A local array receives the correction. Manager review never receives it. |
| E07 · same page, balances, holidays and requests | SAMPLE balance rings, show more/less, Apply, holiday expansion, request rows, new/empty actions. The pending panel renders the supplied list without restricting it to pending status. |
| E07 · leave sidebar | SAMPLE type, recipient lookup/chips, dates, reason, message, file picker/drop/remove, cancel, close and validation. The normal provider adds an in-memory request. Files are names only. DEMO-ONLY adapter submission rejects unsupported files and manual routing. |
| E08 · `#/calendar` · `pages/Calendar/Calendar.jsx` | REAL month arrows, Today and filter menu. SAMPLE holidays, leave, birthdays, anniversaries, legend, grid and upcoming list from `data/calendarEvents.js`. DEAD team distinction because the filter does not restrict team members. Event chips and overflow counts have no detail action. |
| E09 · `#/task-box` · `pages/TaskBox/TaskBox.jsx` | SAMPLE assigned/raised tabs, priority counts and filters, selected row, details, dates, overdue marker, labels, linked issues and attachment labels use `data/tasks.js` and `data/people.js`. Status is read-only. No download is wired. |
| E09 · Create Task | SAMPLE title, type, priority, description, assignee, reporter, labels, due date, file names, validation, cancel and submit. Creation updates the provider. DEMO-ONLY alternate people and store adapter. Create offers Urgent while the filter offers High, Medium and Low. |
| E10 · `#/helpdesk` · `pages/Helpdesk/Helpdesk.jsx` | SAMPLE `data/helpdesk.js` powers categories, tickets and FAQ expansion. New Ticket, subject validation, category, priority, description, cancel and submit operate locally. DEAD description persistence and detail opening. The draft description is discarded. |
| E11 · `#/hr-policies` · `pages/HRPolicies/HRPolicies.jsx` | SAMPLE titles, summaries, versions, dates and acknowledgment badges from `data/policies.js`. Search, category chips and clear work on fixtures. No document-opening or acknowledgment action exists. |
| E12 · `#/settings` · `pages/Settings/Settings.jsx` | REAL device-local reads, writes, tabs and save feedback. SAMPLE event catalog, email, CC, mobile and bell switches plus date/time/timezone defaults from `data/settings.js`. No delivery service consumes the switches. `utils/format.js` does not read the saved format choices. DEMO-ONLY per-persona preferences. |

## Manager controls

All six entries use `pages/Manager/ManagerPages.jsx`. Each requires `manager.workspace` plus its [registered feature gate](execution-roadmap.md#manager).

| Flow and export | Current controls, records and limitations |
|---|---|
| M01 · `#/team` · `TeamOverview` | SAMPLE. `LiveTeamOverview` uses inline `TEAM` for search, status cards, roster and details. DEMO-ONLY `pages/Manager/DemoTeamOverview.jsx` supplies edit, title, department, manager, reason, validation, discard, transfer and history actions. |
| M02 · `#/team-calendar` · `TeamCalendar` | SAMPLE. The person filter and empty/results table use `TEAM_LEAVE_EVENTS` and `TEAM`. |
| M03 · `#/leave-approvals` · `LeaveApprovals` | SAMPLE pending rows, count, detail, approve/reject and history from `INITIAL_APPROVALS`. Decisions update local status. DEAD reason persistence. |
| M04 · `#/attendance-exceptions` · `AttendanceExceptions` | SAMPLE `INITIAL_EXCEPTIONS` and `INITIAL_CORRECTIONS`. Approve and Reject both set an exception to resolved. The separate correction rows have no review action. |
| M05 · `#/team-tasks` · `TeamTasks` | SAMPLE `INITIAL_TEAM_TASKS`, assignee filter, proposed assignee select and per-row reassign. No connection to Task Box. |
| M06 · `#/team-reports` · `TeamReports` | SAMPLE roster, calculated sample attendance and fixed leave/completion metrics. DEAD range effect and Export. |

## HR Administration controls

`pages/HR/HRPages.jsx` owns the following exports, including the re-export of Employee Records. Require `hr.workspace` plus the [feature gate](execution-roadmap.md#hr-administrator).

| Flow and export | Current controls, records and limitations |
|---|---|
| H01 · `#/people-administration` · `HrPeopleDirectory` | SAMPLE `EMPLOYEES`, headcount, status, search, department, results, detail. DEMO-ONLY scoped employment edit, title, department, reporting manager, reason, save and cancel. No live directory read here. |
| H02 · `#/employee-records` · `pages/HR/EmployeeRecords.jsx` | DEMO-ONLY employee selector, identity, employment, leave and history panels. Documents already explains unavailability. The normal branch displays a message directing users back to persona selection. |
| H03 · `#/attendance-administration` · `HrAttendance` | SAMPLE employee/date filters and attendance rows use `EMPLOYEES` and `ATTENDANCE`. |
| H04 · `#/employee-lifecycle` · `EmployeeLifecycle` | SAMPLE status columns and local Move actions. DEAD invite instruction with no corresponding button on the board. |
| H04 · `pages/Workspace/StaffAdministration.jsx` | REAL KEEP staff read, add/edit, staff number, names, work email, job title, start date, department creation and selection, reporting manager, reason, save/cancel, request provisioning and retry. DEAD route connection. `App.jsx` currently instantiates this component only with `accounts`, suppressing its HR form. |
| H05 · `#/leave-policies` · `LeavePolicies` | SAMPLE `LEAVE_TYPES`, paid/attachment flags, effective date, accrual, cap and negative-balance inputs. DEAD save path. |
| H06 · `#/leave-adjustments` · `LeaveAdjustments` | SAMPLE employee/type, signed hours, reason, validation and submit prepend to local `LEDGER`. The starting value comes from the first row or a fixed fallback. |
| H07 · `#/holiday-administration` · `HolidayCalendarHr` | SAMPLE `HOLIDAYS`, fixed year selector, Add Holiday, date, name and paid checkbox. DEAD Save. |
| H08 · `#/policy-administration` · `PolicyAdministration` | SAMPLE `POLICIES`, version, audience and acknowledgment figures. DEAD Publish returns the same array. Archive has no action. |
| H09 · `#/people-requests` · `HrRequests` | SAMPLE `HR_REQUESTS` table and planned message. No case workflow. |
| H10 · `#/people-reports` · `HrReports` | SAMPLE headcount and department grouping from `EMPLOYEES`. Turnover and leave hours are constants. |

## Support Operations controls

`pages/Support/SupportPages.jsx` supplies all five views. Require `support.workspace` plus the [feature gate](execution-roadmap.md#support-agent).

| Flow and export | Current controls, records and limitations |
|---|---|
| S01 · `#/queues` · `QueueInbox` | SAMPLE `QUEUE_TICKETS`, counts, search by ID or subject, detail and SLA strings. DEAD Assign to me. |
| S02 · `#/assigned-tickets` · `MyAssignedTickets` | SAMPLE `MY_TICKETS`, details and note input. DEAD note persistence and Update Status. No status selector. |
| S03 · `#/escalations` · `SlaEscalations` | SAMPLE `ESCALATIONS`. At-risk and breached counts match display strings. No running SLA or escalation operation. |
| S04 · `#/knowledge-base` · `KnowledgeBase` | SAMPLE searchable `ARTICLES`, including a draft. REAL `knowledge.manage` check on the edit affordance. DEAD Edit article action. |
| S05 · `#/queue-analytics` · `QueueAnalytics` | SAMPLE fixed metrics, response times, SLA percentages and queue breakdown rows. |

## System Administration controls

Require `admin.workspace` plus the [feature gate](execution-roadmap.md#system-administrator). A03–A05, A07 and A08 come from `pages/Admin/AdminPages.jsx`.

| Flow and export | Current controls, records and limitations |
|---|---|
| A01 · `#/accounts` · `pages/Workspace/StaffAdministration.jsx` | REAL KEEP account list, retry, send/resend, reconciliation, suspend, restore, deactivate, reason, confirm and cancel. `account.invite` gates delivery. `account.deactivate` gates transitions. DEMO-ONLY alternate list and blocked changes. |
| A02 · `#/roles-permissions` · `pages/Workspace/RoleAdministration.jsx` | REAL KEEP account selection, role checkboxes, reason, validation, save, cancel, permission disclosure, refresh and retry. DEMO-ONLY alternate administration data and disabled editing. |
| A03 · `#/organization-configuration` · `OrganizationConfig` | SAMPLE `DEPARTMENTS`, row details, name and parent fields. DEAD Save (local) closes the panel. |
| A04 · `#/feature-flags` · `FeatureFlags` | SAMPLE `INITIAL_FLAGS` and local toggle. DEAD rollout effect. No application feature reads the change. |
| A05 · `#/integrations` · `Integrations` | SAMPLE `INTEGRATIONS`, connection status, last sync and detail panel. No configuration service. |
| A06 · `#/security-audit` · `AccessAudit` in `pages/Workspace/RoleAdministration.jsx` | REAL KEEP two protected audit reads, chronological merge, reasons, actors, targets, role differences and retry. DEMO-ONLY empty alternate responses. Current sample/live wording is misleading. |
| A07 · `#/system-health` · `SystemHealth` | SAMPLE `HEALTH_CARDS` and `JOBS`. The page does not call the existing health endpoints. |
| A08 · `#/fallback-leave-approvals` · `FallbackLeaveApprovals` | SAMPLE `FALLBACK_REQUESTS`, pending list, detail and local approval/rejection. No live assignment check is demonstrated by those examples. |

## Data sources and boundaries

| Source | Current responsibility |
|---|---|
| `api/auth.api.js`, `lib/supabaseClient.js`, `hooks/auth.hooks.jsx` | REAL KEEP Supabase password sign-in, logout, access resolution, restricted own-profile update, role administration and audit. DEMO-ONLY alternate resolution, write guards, client pause/resume and response shortcuts. Preserve real Auth lifecycle and service-isolation assertions. |
| `api/staff.api.js` | REAL KEEP `staffRpc`, directory mapping and bearer-token invitation delivery. DEMO-ONLY alternate RPC dispatch and service guards. |
| `hooks/appData.hooks.jsx` | SAMPLE `LiveAppDataProvider` dynamically imports `data/notifications.js`, `data/tasks.js` and `data/timeManagement.js`. It prepends tasks and leave requests and marks notifications in memory. DEMO-ONLY `DemoAppDataProvider` subscribes to the tab store and dispatches operations. |
| `hooks/useAsyncData.js`, `hooks/useTabs.js`, `hooks/useModalDialog.js` | REAL generic loading, selection, focus and dialog behavior. The caller determines whether data is live or sampled. |
| `data/demoMode.js`, `data/demoAccess.js`, `data/demoCapabilities.js`, `data/demoPersonas.js` | DEMO-ONLY development entry, six synthetic identities, mock grants and access context. |
| `data/demoEntities.js`, `data/demoContracts.js`, `data/demoMigration.js`, `data/demoSession.js`, `data/demoStore.js` | DEMO-ONLY business seeds, validation, legacy conversion, `nx:demoSession:v1`, `nx:demoRole`, subscription, reset and command dispatch. |
| `data/demoSelectors.js`, `data/demoOperations.js`, `data/demoPageAdapters.js`, `api/demo.api.js` | DEMO-ONLY record filtering, synthetic write and history logic, compatibility commands, directory and account responses. Several retained checks import these modules directly. |
| Browser storage | REAL KEEP `nx:identity`, `nx:returnTo`, `nx:lastValidRoute`, `nx:workspace` and Supabase-managed storage. Settings keys `nx:prefs:notifications` and `nx:prefs:datetime` currently use browser-wide local storage. Never clear all storage to remove obsolete keys. |
| Repository-root `server/app.js`, `server/middleware/auth.middleware.js`, `server/routes/profiles.routes.js`, `server/routes/invitations.routes.js` | REAL KEEP token verification, fresh access, ownership, account metadata, profile allowlist, invitation delivery and health routes. Static distribution is public. No business JSON endpoint exists or is required. |
| Repository-root `server/services/invitations.service.js`, `server/services/identity-sync.service.js`, `server/utils/supabaseAdmin.js`, `scripts/sync-identity.mjs` | REAL KEEP leased invitation delivery, reconciliation, revision-aware identity sync and server-only privileged credentials. |
| Repository-root `supabase/migrations/006_rbac.sql`, `007_hr_support_authorization.sql`, `008_identity_foundation.sql`, `009_permission_gaps.sql`, `010_attendance_leave.sql` | REAL KEEP database definitions for grants, eligibility, RLS, staff, dedicated permissions, attendance, leave and fallback. Migration files alone do not confirm deployment. |
| `client/public/data/portal-preview.v1.json`, `api/portalPreview.api.js`, `hooks/appData.hooks.jsx` | P2 adds a public fictional asset and a permission-aware read-only hook for future cards. Existing pages still use their current sources. See the [public data contract](execution-roadmap.md#preview-account-and-json-contract). |

## Conflicts resolved by source inspection

| Earlier claim or assumption | Current evidence and execution rule |
|---|---|
| README presented attendance and leave as operational and listed PrimeReact. | `TimeManagement.jsx` uses local data. Root `package.json` declares React, Vite and Chart.js without PrimeReact. The README now separates these facts. |
| The previous roadmap treated HR People and Lifecycle as live. | H01 uses inline records and H04 mounts the sample board. The existing real staff form is in `StaffAdministration.jsx`. `tests/identity.browser.mjs` expects that form on the lifecycle route. |
| The [glossary](permission-matrix-and-glossary.md) attributes queue analytics to HR through migration 007. | The 007 grant condition assigns `queue.report.read` to Support. The registry also requires `support.workspace`. Preserve actual resolved grants. |
| The glossary lists Team Calendar under `calendar.read` and additional edit rights for Employee Records. | `data/nav.js` requires `manager.workspace` + `team.read` and `hr.workspace` + `employee.read_private` respectively. Keep both registered policies. |
| Entering an authorized route guarantees its data call. | Migration 008 `staff_directory` checks `directory.read` even for Org View. `staff_administration` checks `employee.update_employment` or `account.invite` even when the Accounts route admits `account.read`. Keep both layers and handle service denial. |
| The [slice contract](attendance-leave-slice-contract.md) begins with “No code yet” and lists REST paths. | Its implementation section and migration 010 establish database functions. `server/app.js` has no attendance, leave or calendar REST router. Current UI actions do not use those functions. |
| Old control notes described a working live name editor, unrestricted menu links and banner mode props as authoritative. | Current `Profile.jsx` disables live editing. `DashboardLayout.jsx` checks individual grants. `SharedUI.jsx` reads the current identity branch for its banner. |

For deletion prerequisites, test filenames and the complete protection boundary, use the [KEEP list](execution-roadmap.md#protected-foundation) and [conditional manifest](execution-roadmap.md#deletion-manifest). No cleanup belongs to P0.
