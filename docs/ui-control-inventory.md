# Nexus UI control inventory

**Source inspection · 21 December 2026.** This is a starting point for P1, not a browser test report. The middle column describes existing code, including handlers that may be unreachable. The last column describes future work. Recheck at implementation time against the [route index](execution-roadmap.md#flow-inventory) and [interaction contract](frontend-role-ui-spec.md#interaction-contract). Paths start at `client/src/` unless specified.

## Protected entry and shared shell

| ID and source | Current behavior | Treatment |
|---|---|---|
| F01 · `pages/Login/Login.jsx`, `hooks/auth.hooks.jsx`, `api/auth.api.js` | Sign-in, session changes, access refresh on focus and timer, email assistance and sign-out. The Auth provider clears the legacy role key | Preserve. Check an allowed return, denied return and recoverable logout failure |
| F02 · `pages/Workspace/AcceptInvitation.jsx`, `api/staff.api.js` | Separate branch. Password setup and ownership confirmation precede invitation acceptance and access refresh. Includes a legacy demo check | Preserve the existing invited-session flow. No invitation delivery from business screens |
| F03 · `App.jsx`, `components/ProtectedRoute/ProtectedRoute.jsx`, `utils/access.js` | Public-only sign-in, outer and child guards, return hash, last valid route, loading, 401/403, failed access and unknown routes | Preserve checks before child mount, recovery and 404. Never infer access from sample records |
| F03 · `data/nav.js`, `hooks/workspace.hooks.js`, `pages/Workspace/DashboardHome.jsx` | Permissions select a workspace at the same dashboard hash. Employee shortcut has its own guard | Restyle existing controls without changing selection or tab storage |
| F03 · `layouts/DashboardLayout/DashboardLayout.jsx` | Permitted sidebar and tools, breadcrumbs, drawer, account menu, profile and Settings links, sign-out | Group and collapse links. Keep skip link, focus return and actual authorized navigation |
| F04 · same layout and `layouts/DashboardLayout/SearchPreview.jsx` | Fixed disclosure with grant-filtered page examples and fictional people behind `directory.read`. Read-only field, inert rows, Escape/close/outside dismissal and focus return. Original shell/search preserved in unimported `DashboardLayoutWithLiveSearch.legacy.jsx` | Implemented for F04 only. No directory request, matching, shortcut, result activation or retry. Exceptional states use isolated renders. See [activity log](activity-log.md#2026-12-21--p4-f04-search-review-consolidated); app-level provider initialization remains |
| F05 · same layout, `layouts/DashboardLayout/NotificationPreview.jsx` and `data/sampleNotifications.js` | Fixed three-unread badge, four fictional messages, dated read styles and Sample data label. Bell/panel require `notification.read`; Settings also requires `preferences.self`. Mark-all is disabled; rows are inert. Original shell preserved in unimported `DashboardLayoutWithLiveNotifications.legacy.jsx` | Implemented for F05 only. Open, close and permitted Settings navigation remain. No provider consumer, read tracking, mutation, fetch, polling or count changes. Empty/skeleton/error/unavailable variants are isolated review renders. See [activity log](activity-log.md#2026-12-21--p4-f05-notifications); `App.jsx` retains the provider for unmigrated pages |
| E01, M00, H00, S00, A00 · `pages/Workspace/Workspace.jsx` and `DashboardHome.jsx` | Employee has a dedicated dashboard. Elevated homes list permitted workspace tools | Retain dispatch and tool access. Compose four distinct elevated dashboards behind the same checks |

## Employee

| Card and source | Current behavior | Treatment |
|---|---|---|
| E01 · `pages/Dashboard/Dashboard.jsx` | Clock, shift progress, request search, tile selection and save, event calculations and pending count | Replace operational dependencies with fixed attendance, leave, task and request content. Check each link |
| E02 · `pages/Profile/Profile.jsx`, `ProfilePreview.jsx`, `data/samplePeople.js` and `data/sampleProfile.js` | Real `profile.self` gate and signed-in account context, separate fictional profile summary, Work & personal / Emergency contacts / Documents tabs, work contact and document details, and a read-only personal form. Save and Download remain disabled. Empty/skeleton/error/unavailable, missing-manager and empty-tab examples use isolated renders | Implemented for E02 only. Tabs support arrows, Home/End and roving focus without persistence. No staff lookup, private-record access, upload, download, profile write or business storage. Original implementation and CSS remain in unimported `ProfileWithLiveEmployment.legacy.jsx` and `Profile.legacy.css`; the app-level provider remains for unmigrated pages |
| E03 · `pages/Employees/Employees.jsx` and `EmployeesPreview.jsx` | Permission-gated static work roster, read-only search, disabled department choices and corresponding contact dialogs. Compact/Comfortable icons change row spacing in memory only. Original directory and CSS preserved in disconnected legacy files | Implemented for E03 only. No directory lookup, filtering, email activation, saved density preference or private fields. Exceptional states use isolated renders; this route bypasses the legacy app-data provider |
| E04 · `pages/Organization/Organization.jsx` and `components/OrgChartView/OrgChartView.jsx` | Directory load, organization views, search, expansion and print | Fixed hierarchy and view switching. Preserve directory restriction on people. No data request or print |
| E05 · `pages/TimeManagement/TimeManagement.jsx`, `hooks/useClock.js` | Time and attendance panels, clock handlers, weekly/monthly chart and history | Fixed paired and missing punches. No running clock effects, clock actions or calculations |
| E06 · same page | Correction form and history with a submit handler | Show original and proposed values separately. Disable submission |
| E07 · same page and `hooks/appData.hooks.jsx` | Leave balances, holidays, request sidebar and provider insertion | Static balances, history, form and confirmation. No uploads, validation or row changes |
| E08 · `pages/Calendar/Calendar.jsx` | Current date, grid calculation, filters and upcoming items | Fixed period with consistent grid and agenda examples |
| E09 · `pages/TaskBox/TaskBox.jsx` | Tabs, local people and labels, create dialog and `addTask` | Show task details and a fixed form. Preserve the original collection |
| E10 · `pages/Helpdesk/Helpdesk.jsx` | Ticket subject check and local insertion, FAQ expansion | Keep disclosure, add static requester thread and reply preview |
| E11 · `pages/HRPolicies/HRPolicies.jsx` | Search, categories, reset and policy cards | Display fixed list, policy content and acknowledgment example |
| E12 · `pages/Settings/Settings.jsx` | Reads preference keys and writes on controls changing. Save/error feedback and alternate demo storage | Replace the mounted settings view. No initialization from storage, saves or preference effects |

## Manager

Source · `pages/Manager/ManagerPages.jsx`. Older `DemoTeamOverview.jsx` and its dependencies do not provide authorization.

| Card and export | Current behavior | Treatment |
|---|---|---|
| M01 · TeamOverview | Inline team, attendance counts, search and detail | Fixed direct reports and work details |
| M02 · TeamCalendar | Person filter and leave rows | Prepared calendar and agenda, no filter effect |
| M03 · LeaveApprovals | Local decisions change pending and history rows | Fixed manager reviews with disabled outcomes |
| M04 · AttendanceExceptions | Action handlers change exception status. Corrections have separate rows | Show the two concepts separately. Only correction reviews have decision previews |
| M05 · TeamTasks | Assignee filtering and local reassignment | Show recorded ownership and a fixed reassignment form |
| M06 · TeamReports | Sample aggregates and range/export affordances | Consistent period, chart and comparison table. Disable export |

## HR Administrator

Source · `pages/HR/HRPages.jsx` with detail components listed below.

| Card and export | Current behavior | Treatment |
|---|---|---|
| H01 · HrPeopleDirectory | Inline roster, filters, metrics, detail and legacy edit branch | Static roster shared with H02. Retain employment permission on edit preview |
| H02 · `pages/HR/EmployeeRecords.jsx` | Ordinary route returns an unavailable view. Older tabs depend on demo selectors | Complete fictional employment summary, detail and missing-value states without a persona |
| H03 · HrAttendance | Employee/date filters and attendance examples | Fixed daily roster and exception details |
| H04 · EmployeeLifecycle and `pages/Workspace/StaffAdministration.jsx` | The current export mounts `StaffAdministration` in HR mode. It calls `staff_administration` and includes staff, department and provision-request handlers | Render a separate static lifecycle view. Retain the original component in source. Check mount traffic as well as buttons |
| H05 · LeavePolicies | Leave types, rule inputs and save affordance | Fixed rule and proposed change example |
| H06 · LeaveAdjustments | Employee/type selection, validation and ledger insertion | Fixed ledger and adjustment confirmation with no balance changes |
| H07 · HolidayCalendarHr | Holiday list, year and add fields | Static year with shared holiday details and preview |
| H08 · PolicyAdministration | Versions, audience counts and publish/archive controls | Fixed publication, acknowledgment and confirmation panels |
| H09 · HrRequests | Planned message and basic request table | Full queue, details and history for fictional HR cases |
| H10 · HrReports | Department grouping plus fixed metrics | Consistent reporting period and coverage notes |

## Support Agent

Source · `pages/Support/SupportPages.jsx`.

| Card and export | Current behavior | Treatment |
|---|---|---|
| S01 · QueueInbox | Sample rows, searching, detail and assignment control | Queue and claim preview without changes |
| S02 · MyAssignedTickets | Selected ticket, notes input and status action | Separate fixed public reply and internal-note layouts |
| S03 · SlaEscalations | Example risk strings and escalations | Dated SLA examples. No live countdown |
| S04 · KnowledgeBase | Search, categories, sample article list and `knowledge.manage` edit check | Published examples and appropriately gated editor preview |
| S05 · QueueAnalytics | Fixed response and SLA metrics | Period-scoped Chart.js views and comparison table |

## System Administrator

Source · `pages/Admin/AdminPages.jsx` unless specified. `App.jsx` directly dispatches A01, A02 and A06.

| Card and source | Current behavior | Treatment |
|---|---|---|
| A01 · `pages/Workspace/StaffAdministration.jsx` | Accounts mode reads staff, sends invitations and performs access transitions with extra gates | Separate fictional view. Do not mount the service-backed component. Keep action gates |
| A02 · `pages/Workspace/RoleAdministration.jsx` | Account/role read on mount, assignment writes, reason, refresh and retry | Depict the matrix and confirmation only. Actual RBAC remains independent |
| A03 · OrganizationConfig | Sample departments and local form | Complete hierarchy, details and edit preview |
| A04 · FeatureFlags | Local switches change flag state | Complete flag list, rollout details and disabled change confirmation |
| A05 · Integrations | Connection examples and detail | Complete catalog and setup preview without secrets or connection checks |
| A06 · AccessAudit in `pages/Workspace/RoleAdministration.jsx` | Reads and merges access and staff audit events | Static dated timeline and detail. Neither audit read should run |
| A07 · SystemHealth | Sample status cards and jobs | Dated service and job views with explicit sample labels. No polling |
| A08 · FallbackLeaveApprovals | Local decisions remove rows | Fixed fallback cases only. Disable decisions |

## Dependencies to recheck in P1

- Trace `AppDataProvider` in `App.jsx`. The E03 employees route bypasses it; other routes retain it. Its current `LiveAppDataProvider` imports notifications, tasks and time samples on mount. The preview context can request `client/public/data/portal-preview.v1.json` through `api/portalPreview.api.js`. Do not adopt `usePortalPreview` for this redesign. Keep older providers available to unconverted consumers until the final consumer has migrated. Verify the finished shell does not initialize business state.
- Separate presentation helpers in `components/SharedUI.jsx`, `hooks/useTabs.js` and `hooks/useModalDialog.js` from effects in callers. Retain source for prior demo, data, API and service paths without invoking them from new business views.
- Keep existing Supabase storage and `nx:identity`, `nx:returnTo`, `nx:lastValidRoute` and `nx:workspace`. Check that redesigned pages never touch `nx:prefs:notifications`, `nx:prefs:datetime`, business drafts or demo stores. Never clear browser storage wholesale.
- Inspect [shell](../tests/shell.browser.mjs), [RBAC](../tests/rbac.browser.mjs) and [identity](../tests/identity.browser.mjs) browser checks. Some assertions exercise searches, role assignment and personnel workflows that the visual release disconnects. Separate those expectations from security assertions. Record conflicts without deleting, skipping or weakening checks.
- The [earlier baseline](p1-protection-baseline.md) predates current F01–F03 and H04 code. Re-establish test results before attributing any failure to a redesign. Historical results do not verify the current checkout.
