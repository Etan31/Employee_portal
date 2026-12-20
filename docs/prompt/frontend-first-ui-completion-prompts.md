# Nexus frontend flow cards

Pick the **one approved ID** from the [roadmap](../execution-roadmap.md#flow-inventory). Each card includes the shared rules and completion checks. “Next” is for a later session. Stop after the chosen card.

[Foundation](#shared-foundation) · [Employee](#employee) · [Manager](#manager) · [HR](#hr-administrator) · [Support](#support-agent) · [System Admin](#system-administrator)

## Suggested execution order

P0 is complete. Continue only when the relevant phase or card is authorized. Work on one card per session and stop for review before starting another.

1. **P1 — Protection baseline.** Trace retained security assertions and imports. Record baseline failures and block incompatible removals.
2. **P2 — Read-only asset and loader.** Prepare the public-safe JSON asset and its frontend loader. Preserve live identity services when the asset is unavailable.
3. **F01–F05 — Shared foundation.** Preserve sign-in, invitations, workspace navigation and search, then connect read-only notifications.
4. **E01–E12 — Employee.** Complete dashboard, profile, directory, organization, attendance, corrections, leave, calendar, tasks, helpdesk, policies and settings.
5. **M01–M06 — Manager.** Complete team overview, calendar, leave review, attendance exceptions, tasks and reports.
6. **H01–H10 — HR Administrator.** Complete the people views, reconnect the existing lifecycle form, and finish the remaining previews, placeholder and reports.
7. **S01–S05 — Support Agent.** Complete the queue, assigned tickets, escalations, knowledge base and analytics.
8. **A01–A08 — System Administrator.** Preserve accounts, roles and audit, then finish the guarded placeholders and fallback leave review.
9. **C01 — Conditional cleanup.** Recheck imports and the deletion manifest. Remove only authorized items whose replacements and retained checks are ready.
10. **V01 — Final reconciliation.** Verify the route inventory and flow cards, run the existing checks, and report any unverified role or blocked deletion.

The [roadmap](../execution-roadmap.md#execution-order) defines each phase and its exit condition. Cross-page data must agree when its participating cards are complete.

## Shared instructions

- When planning or replanning, ask **at least five distinct clarifying questions** before finalizing the plan. Follow the [planning rule and source order](README.md). Wait for plan approval before execution.
- Read the matching [control evidence](../ui-control-inventory.md), `client/src/data/nav.js`, `client/src/App.jsx` and the named files. Frontend paths below start at `client/src/`. Paths starting with `tests/`, `docs/` or `server/` start at the repository root.
- Preserve Supabase Auth, `get_access_context`, capability codes, both route guards, workspace selection and protected identity services. Keep existing real operations separate from fictional records. Treat server, SQL and security logic as read-only.
- For preview content, read the [public fictional snapshot](../execution-roadmap.md#preview-account-and-json-contract). Label it “Sample data · Read-only”. Allow temporary form input and validation. Disable submission, explain why, and discard drafts on cancel or exit. Never send fictional input to a real service.
- No persona switcher, simulated business state, fake persistence, new dependencies, backend work, grant changes, redesign, animation, new domains, new automated tests or unsolicited commits. Use pnpm only. Keep `docs/notes/` intact.
- Wire first, delete second. Follow the [protection and deletion rules](../execution-roadmap.md#deletion-manifest). Only minimal existing test setup changes may be considered to preserve the same security assertions. If a check cannot survive, block the conflicting removal. Never skip or weaken it.

## Completion checks

These checks apply to **every flow card** after implementation is authorized. P0 has no build, browser or test step.

1. Exercise the flow in the browser. Preview flows use the server-provided JSON on the real page. Live flows retain their protected source even if the asset fails. Placeholders require no records and explain what is unavailable. Verify the card-specific results below.
2. Preserve every route and action gate, including direct URL denial. Check plain-language loading, empty, error, retry and denied states where applicable. Check keyboard, focus and narrow-screen behavior for changed controls. Confirm drafts cannot change records.
3. Run `pnpm build`, `pnpm test:rbac`, `pnpm test:rbac:browser`, `pnpm test:identity:browser` and the relevant retained standalone browser checks with `pnpm exec node tests/<file>.browser.mjs`. The build and existing security checks must pass. Add no new tests.
4. Record the changed files, source used, browser observations, check results and any unavailable verification. Employee-only access cannot prove an elevated success path. Leave unverified or blocked checks open. Stop for review.

## Shared foundation

### F01 Sign in and out

`#/login` · Public-only login, authenticated logout · Live Auth

- **Goal** Use the normal Supabase session for every entry.
- **Read first** `pages/Login/Login.jsx`, `hooks/auth.hooks.jsx`, `api/auth.api.js`
- **Scope** Keep the email and password form, email assistance, existing return destination, refresh and logout recovery. Retire persona entry only after P1 clears the affected assertions.
- **Out of scope** New recovery flows, alternate login or session rewrites.
- **Done when** A permitted destination resumes after login, a denied one stays protected and a failed logout leaves the session recoverable. [Completion checks](#completion-checks) pass.
- **Next** [F02 Accept invitation](#f02-accept-invitation)

### F02 Accept invitation

`#/accept-invitation` · Invited Auth session and server acceptance checks · Live invitation

- **Goal** Preserve verified account setup.
- **Read first** `pages/Workspace/AcceptInvitation.jsx`, `api/staff.api.js`, `docs/identity-foundation.md`
- **Scope** Retain the invitation callback, password and ownership confirmation, acceptance RPC, profile refresh and sign-out. Remove only the obsolete alternate screen when safe.
- **Out of scope** Creating users, sending email or changing eligibility checks.
- **Done when** A missing session gets guidance, errors remain recoverable and only confirmed acceptance reaches home. [Completion checks](#completion-checks) pass.
- **Next** [F03 Workspace home and navigation](#f03-workspace-home-and-navigation)

### F03 Workspace home and navigation

`#/dashboard` · Any of `dashboard.read`, `manager.workspace`, `hr.workspace`, `support.workspace`, `admin.workspace` · Live grants

- **Goal** Enter the right workspace from the shared home.
- **Read first** `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `hooks/workspace.hooks.js`, `layouts/DashboardLayout/DashboardLayout.jsx`
- **Scope** Preserve authorized selection, sidebar, tool links, account menu, breadcrumbs, mobile drawer, focus and recovery. Remove fictional session controls when cleared.
- **Out of scope** New routes, role-name checks or replacing navigation storage.
- **Done when** Workspace changes keep the home URL, denied children never mount, and unknown hashes still reach NotFound. [Completion checks](#completion-checks) pass.
- **Next** [F04 Search pages and people](#f04-search-pages-and-people)

### F04 Search pages and people

Header search · Target route gates, `directory.read` for people · Live directory

- **Goal** Find permitted pages and real work contacts.
- **Read first** `layouts/DashboardLayout/DashboardLayout.jsx`, `api/staff.api.js`, `components/SharedUI.jsx`
- **Scope** Preserve shortcut keys, arrow selection, Enter, Escape, retry with query intact, work details and directory link. Remove fictional search results.
- **Out of scope** Private fields, snapshot contacts or extra search services.
- **Done when** A missing directory grant prevents people lookup, hidden unauthorized pages never appear and closing details restores focus. [Completion checks](#completion-checks) pass.
- **Next** [F05 Notifications](#f05-notifications)

### F05 Notifications

Header bell · `notification.read` · `employee.notifications`

- **Goal** Read the supplied notification snapshot.
- **Read first** `layouts/DashboardLayout/DashboardLayout.jsx`, `hooks/appData.hooks.jsx`
- **Scope** Display timestamps and counts from supplied read flags. Keep the preferences link gated by preferences.self. Make marking read unavailable.
- **Out of scope** Mutating flags, persisting reads or delivering notifications.
- **Done when** No bell appears without its grant. Opening or reloading the panel never changes read flags or counts. [Completion checks](#completion-checks) pass.
- **Next** [E01 Employee dashboard](#e01-employee-dashboard)

## Employee

### E01 Employee dashboard

`#/dashboard`, `#/my-dashboard` · `dashboard.read` · `employee.highlights`, `employee.shifts`, `employee.attendance`, `employee.leaveRequests`, `shared.calendarEvents`

- **Goal** Show one consistent employee home through both entries.
- **Read first** `pages/Dashboard/Dashboard.jsx`, `data/apps.js`, `data/requests.js`, `hooks/useClock.js`
- **Scope** Reuse the dashboard. Filter shortcuts and widgets by their target capabilities. Display shift, latest punch, pending count, highlights and events from the snapshot. Keep current time distinct from recorded punches.
- **Out of scope** Duplicate home, clock writes, fake tile saves or unsupported request catalog.
- **Done when** Both entries agree with Time Management and Calendar for the same snapshot. Links never promise unavailable actions. [Completion checks](#completion-checks) pass.
- **Next** [E02 My profile](#e02-my-profile)

### E02 My profile

`#/profile` · `profile.self` · Live profile and `my_staff_record`

- **Goal** Read real identity and employment details.
- **Read first** `pages/Profile/Profile.jsx`, `api/auth.api.js`, `api/staff.api.js`
- **Scope** Keep account identity, roles, employment fields and HR guidance. Retire fictional private details and the unusable edit affordance. Preserve the existing restricted profile update adapter.
- **Out of scope** New writes, private contact editing or employment changes.
- **Done when** The signed-in user sees only their own permitted fields and can recover from a failed staff read. [Completion checks](#completion-checks) pass.
- **Next** [E03 Employee directory](#e03-employee-directory)

### E03 Employee directory

`#/employees` · `directory.read` · Live `staff_directory`

- **Goal** Find active colleagues using work-safe fields.
- **Read first** `pages/Employees/Employees.jsx`, `api/staff.api.js`, `tests/identity.browser.mjs`
- **Scope** Preserve search, department selection, clear, details, work email, keyboard dismissal and focus return. Distinguish an empty directory from no search results.
- **Out of scope** Private fields, alternate directory records or changes to authorization.
- **Done when** Search and department filters combine, no-match copy matches the applicable existing checks and details exclude private fields. [Completion checks](#completion-checks) pass.
- **Next** [E04 Organization](#e04-organization)

### E04 Organization

`#/org-view` · `org.read` · Live `staff_directory`, also requires `directory.read`

- **Goal** Explore the real reporting hierarchy.
- **Read first** `pages/Organization/Organization.jsx`, `components/OrgChartView/OrgChartView.jsx`, `utils/staff-tree.js`, `tests/org-view.test.mjs`
- **Scope** Preserve search, reset, view switching, tree expansion, work email, counts, print and reporting warnings. Respect the directory service grant independently.
- **Out of scope** Altering the reporting graph, permission widening or a fallback roster.
- **Done when** Orphans and cycles remain visible. A denied directory read yields guidance without disclosing people. [Completion checks](#completion-checks) pass.
- **Next** [E05 Attendance history](#e05-attendance-history)

### E05 Attendance history

`#/time-management` · `time.self` · `employee.shifts`, `employee.attendance`

- **Goal** Read recorded hours and attendance history.
- **Read first** `pages/TimeManagement/TimeManagement.jsx`, `hooks/useClock.js`, `data/timeManagement.js`
- **Scope** Use supplied business dates, shift, punch pairs, hours and lateness in the clock card, history, charts and metrics. Disable punch actions with an explanation.
- **Out of scope** Clock writes, generating events or calculating pay.
- **Done when** Weekly and monthly displays use matching records. Missing punches stay missing and the dashboard agrees. [Completion checks](#completion-checks) pass.
- **Next** [E06 Attendance corrections](#e06-attendance-corrections)

### E06 Attendance corrections

`#/time-management` · `time.self` · `employee.corrections`, `employee.attendance`

- **Goal** Inspect correction status and preview a request.
- **Read first** `pages/TimeManagement/TimeManagement.jsx`, `docs/attendance-leave-slice-contract.md`
- **Scope** Show supplied correction history. Allow local date, punch type, time and reason input with validation, cancel and disabled submit.
- **Out of scope** Creating corrections or changing raw attendance.
- **Done when** An invalid draft retains input. Cancel or reload discards it and the original history is unchanged. [Completion checks](#completion-checks) pass.
- **Next** [E07 Leave balances and requests](#e07-leave-balances-and-requests)

### E07 Leave balances and requests

`#/time-management` · `time.self` · `shared.leaveTypes`, `employee.leaveBalances`, `employee.leaveRequests`, `shared.holidays`

- **Goal** Understand leave in hours and preview a request.
- **Read first** `pages/TimeManagement/TimeManagement.jsx`, `hooks/appData.hooks.jsx`, `docs/attendance-leave-slice-contract.md`
- **Scope** Show type, balance, period and status. Separate pending from history, validate date and type inputs, and explain disabled submission, cancellation and upload. Show holidays from the shared list.
- **Out of scope** RPC wiring, recipient overrides, proof storage or recalculating balances.
- **Done when** The pending count agrees with E01. Drafts cannot create a request, select a live recipient or change a balance. [Completion checks](#completion-checks) pass.
- **Next** [E08 Calendar](#e08-calendar)

### E08 Calendar

`#/calendar` · `calendar.read` · `shared.holidays`, `shared.calendarEvents`, `employee.leaveRequests`

- **Goal** Browse events without exposing another workspace.
- **Read first** `pages/Calendar/Calendar.jsx`, `data/calendarEvents.js`
- **Scope** Keep month controls, Today, legend and upcoming list. Show supported event filters only. Gate own leave by time.self and reserve team leave for M02.
- **Out of scope** Broad leave visibility, invented events or duplicate team filters.
- **Done when** The grid and upcoming list agree on the selected filter, and holidays agree with E07 and H07. [Completion checks](#completion-checks) pass.
- **Next** [E09 Task Box](#e09-task-box)

### E09 Task Box

`#/task-box` · `task.self` · `employee.tasks`

- **Goal** Inspect assigned and raised work separately from tickets.
- **Read first** `pages/TaskBox/TaskBox.jsx`, `data/tasks.js`, `data/people.js`
- **Scope** Use supplied relationships, status, priorities, dates, descriptions and labels. Preview task creation with fictional choices and disabled submission. Show attachment names as text only if supplied.
- **Out of scope** Ticket creation, changing assignees or status, file transfer.
- **Done when** Filters and detail selection agree. Critical is a task priority and previewing a task never inserts a row. [Completion checks](#completion-checks) pass.
- **Next** [E10 Helpdesk](#e10-helpdesk)

### E10 Helpdesk

`#/helpdesk` · `ticket.self` · `employee.tickets`, `shared.ticketCategories`, `shared.faqs`

- **Goal** Read requester-facing tickets and preview a support request.
- **Read first** `pages/Helpdesk/Helpdesk.jsx`, `data/helpdesk.js`
- **Scope** Keep FAQ expansion. Show subject, description, category, priority, status and supplied public replies. Allow new-ticket and reply drafts with disabled submission.
- **Out of scope** Tasks, agent-only notes, queue changes or sending replies.
- **Done when** Details retain the supplied description. A draft creates no ticket or message, and requester content contains no internal notes. [Completion checks](#completion-checks) pass.
- **Next** [E11 HR policies](#e11-hr-policies)

### E11 HR policies

`#/hr-policies` · `policy.read` · `shared.policies`

- **Goal** Find and read published policy versions.
- **Read first** `pages/HRPolicies/HRPolicies.jsx`, `data/policies.js`
- **Scope** Preserve search and category filters. Show supplied version, owner, effective date, content and acknowledgment state. Explain unavailable acknowledgment.
- **Out of scope** Publishing, draft visibility or writing acknowledgments.
- **Done when** Only published versions appear. Missing content is explained and opening a policy cannot acknowledge it. [Completion checks](#completion-checks) pass.
- **Next** [E12 Settings](#e12-settings)

### E12 Settings

`#/settings` · `preferences.self` · Local display preferences only

- **Goal** Distinguish working device preferences from unavailable delivery settings.
- **Read first** `pages/Settings/Settings.jsx`, `data/settings.js`, `utils/format.js`
- **Scope** Keep browser-local display choices that actually affect formatting. Label successful persistence “Saved on this device”. Explain unavailable delivery channels and handle storage failures.
- **Out of scope** Server preferences, pretending to schedule notifications or storing business data.
- **Done when** A supported choice takes effect and survives reload on this device. A failed save shows no success notice. [Completion checks](#completion-checks) pass.
- **Next** [M01 Team overview](#m01-team-overview)

## Manager

### M01 Team overview

`#/team` · `manager.workspace` + `team.read` · `manager.team`, `manager.attendance`, `manager.tasks`

- **Goal** Inspect the supplied direct-report roster.
- **Read first** `pages/Manager/ManagerPages.jsx`, `pages/Manager/DemoTeamOverview.jsx`
- **Scope** Display work labels, status, leave indicator and workload where supported. Keep search, clear and detail panel. Use the existing TeamOverview export.
- **Out of scope** Employment edits, transfer, reasons, private contacts or invented change history.
- **Done when** Roster figures match supplied rows, no results differs from no reports and the panel has no employment mutations. [Completion checks](#completion-checks) pass.
- **Next** [M02 Team calendar](#m02-team-calendar)

### M02 Team calendar

`#/team-calendar` · `manager.workspace` + `team.read` · `manager.calendar`, `shared.holidays`

- **Goal** See planned team absences.
- **Read first** `pages/Manager/ManagerPages.jsx`, `data/nav.js`
- **Scope** Filter approved absence ranges by fictional report and dates. Show company holidays separately and omit personal reasons.
- **Out of scope** Employee calendar permission substitution, pending cases or changing leave.
- **Done when** Only approved team events overlapping the range appear and clearing filters restores the supplied set. [Completion checks](#completion-checks) pass.
- **Next** [M03 Leave review](#m03-leave-review)

### M03 Leave review

`#/leave-approvals` · `manager.workspace` + `leave.approve` · `manager.leaveApprovals`

- **Goal** Inspect manager-routed requests and preview a decision.
- **Read first** `pages/Manager/ManagerPages.jsx`, `docs/attendance-leave-slice-contract.md`
- **Scope** Separate pending from completed examples. Show dates, hours and status. Provide a draft reason and unavailable approval and rejection controls.
- **Out of scope** Fallback cases, self-approval, decisions, notifications or balance changes.
- **Done when** No fallback item appears. Closing a draft leaves the pending and history lists unchanged. [Completion checks](#completion-checks) pass.
- **Next** [M04 Attendance exceptions](#m04-attendance-exceptions)

### M04 Attendance exceptions

`#/attendance-exceptions` · `manager.workspace` + `attendance.review` · `manager.attendance`, `manager.corrections`

- **Goal** Distinguish a flagged attendance day from a correction request.
- **Read first** `pages/Manager/ManagerPages.jsx`, `docs/attendance-leave-slice-contract.md`
- **Scope** Show exception facts separately from proposed punch changes. Attach review previews only to correction records and disable decisions.
- **Out of scope** Resolving an exception through a local status change or editing a punch.
- **Done when** An exception with no correction has no decision form. Both lists retain their supplied states. [Completion checks](#completion-checks) pass.
- **Next** [M05 Team tasks](#m05-team-tasks)

### M05 Team tasks

`#/team-tasks` · `manager.workspace` + `task.assign_team` · `manager.tasks`, `manager.team`

- **Goal** Review workload and preview assignment.
- **Read first** `pages/Manager/ManagerPages.jsx`, `pages/TaskBox/TaskBox.jsx`
- **Scope** Filter by supplied team member. Show task details, due dates, task priorities and an unsaved assignee choice with disabled submission.
- **Out of scope** Changing ownership, ticket triage or using the live directory as a preview target.
- **Done when** Selecting a proposed assignee changes neither the task nor E09. The filter still uses the recorded assignee. [Completion checks](#completion-checks) pass.
- **Next** [M06 Team reports](#m06-team-reports)

### M06 Team reports

`#/team-reports` · `manager.workspace` + `team.report.read` · `manager.reports`, `manager.attendance`, `manager.tasks`, `manager.calendar`

- **Goal** Explain team totals for a supported period.
- **Read first** `pages/Manager/ManagerPages.jsx`, `data/nav.js`
- **Scope** Use supplied aggregates or complete matching rows for attendance, leave hours and task completion. Show only working range filters.
- **Out of scope** Fabricated percentages, export or extrapolation from partial periods.
- **Done when** Changing period changes the underlying data. Unknown denominators and missing periods display unavailable. [Completion checks](#completion-checks) pass.
- **Next** [H01 HR people directory](#h01-hr-people-directory)

## HR Administrator

### H01 HR people directory

`#/people-administration` · `hr.workspace` + `employee.read_private` · `hr.employmentSummaries`

- **Goal** Browse a fictional employment roster.
- **Read first** `pages/HR/HRPages.jsx`, `pages/HR/EmployeeRecords.jsx`
- **Scope** Keep search, department and status filters, counts and work details. Use the same fictional records as H02. Explain where real lifecycle work belongs.
- **Out of scope** Editing employment in the preview or passing a fictional ID to live services.
- **Done when** Counts reflect the supplied roster and selected work details agree with H02. [Completion checks](#completion-checks) pass.
- **Next** [H02 Employee Records](#h02-employee-records)

### H02 Employee Records

`#/employee-records` · `hr.workspace` + `employee.read_private` · `hr.employmentSummaries`

- **Goal** Show a limited fictional employment summary.
- **Read first** `pages/HR/EmployeeRecords.jsx`, `pages/HR/HRPages.jsx`
- **Scope** Retain the registered export. Show the selected fictional name, title, department, manager label and employment status. Label missing values.
- **Out of scope** Private identity, personal contact, birth date, documents, leave history, change log, edit or upload.
- **Done when** Changing selection updates only the work summary. No private tabs, store access or invitation links remain. [Completion checks](#completion-checks) pass.
- **Next** [H03 HR attendance](#h03-hr-attendance)

### H03 HR attendance

`#/attendance-administration` · `hr.workspace` + `attendance.read_hr` · `hr.attendance`, `hr.employmentSummaries`

- **Goal** Review supplied attendance for HR.
- **Read first** `pages/HR/HRPages.jsx`, `docs/attendance-leave-slice-contract.md`
- **Scope** Filter sample rows by business date and fictional employee. Display in/out, hours and exception facts when present.
- **Out of scope** Correcting events, changing shifts or inferring absent hours.
- **Done when** Combined filters and reset work. Missing clock times are distinct from zero hours. [Completion checks](#completion-checks) pass.
- **Next** [H04 Employee lifecycle](#h04-employee-lifecycle)

### H04 Employee lifecycle

`#/employee-lifecycle` · `hr.workspace` + `employee.update_employment` · Live `staff_administration` and existing identity actions

- **Goal** Restore the existing real staff and provisioning-request interface.
- **Read first** `pages/HR/HRPages.jsx`, `pages/Workspace/StaffAdministration.jsx`, `tests/identity.browser.mjs`, `docs/identity-foundation.md`
- **Scope** Render the existing StaffAdministration component without the accounts prop inside EmployeeLifecycle. Preserve department creation, staff form, manager choice, reason, cancel and eligible request action. Remove local pipeline moves.
- **Out of scope** Route changes, email delivery, access transitions or prefill from fictional records.
- **Done when** The existing identity browser check reaches Add staff member and Save staff record. Only eligible pending records offer Request account. No preview ID reaches an RPC. [Completion checks](#completion-checks) pass.
- **Next** [H05 Leave policies](#h05-leave-policies)

### H05 Leave policies

`#/leave-policies` · `hr.workspace` + `leave.policy.manage` · `shared.leaveTypes`, `hr.leavePolicies`

- **Goal** Inspect leave rules and preview a policy change.
- **Read first** `pages/HR/HRPages.jsx`, `docs/attendance-leave-slice-contract.md`
- **Scope** Display supplied paid status, attachment rule, effective date, accrual and cap in hours. Keep unsaved draft inputs and disabled save.
- **Out of scope** Changing accrual, granting balances or configuring fallback approvers.
- **Done when** Missing rules display unavailable. Editing a draft cannot change E07 or saved policy values. [Completion checks](#completion-checks) pass.
- **Next** [H06 Leave adjustments](#h06-leave-adjustments)

### H06 Leave adjustments

`#/leave-adjustments` · `hr.workspace` + `leave.adjust` · `hr.leaveLedger`, `hr.employmentSummaries`, `shared.leaveTypes`

- **Goal** Review movements and preview an adjustment.
- **Read first** `pages/HR/HRPages.jsx`, `docs/attendance-leave-slice-contract.md`
- **Scope** Filter the ledger by employee and type. Display supplied balances and signed hours. Validate the reason and proposed hours with submission disabled.
- **Out of scope** Inventing a starting balance, inserting entries or adjusting leave.
- **Done when** No unrelated ledger row supplies a balance. Canceling a draft preserves all figures. [Completion checks](#completion-checks) pass.
- **Next** [H07 Holiday calendar](#h07-holiday-calendar)

### H07 Holiday calendar

`#/holiday-administration` · `hr.workspace` + `holiday.manage` · `shared.holidays`

- **Goal** Inspect holidays and preview an entry.
- **Read first** `pages/HR/HRPages.jsx`, `pages/Calendar/Calendar.jsx`
- **Scope** Use supplied years, dates, names and paid flags. Permit an unsaved add form with validation and disabled save.
- **Out of scope** Adding holidays, shifting dates in other views or inventing official holidays.
- **Done when** Filtering shows the correct year. A draft never changes E07 or E08. [Completion checks](#completion-checks) pass.
- **Next** [H08 Policies and acknowledgments](#h08-policies-and-acknowledgments)

### H08 Policies and acknowledgments

`#/policy-administration` · `hr.workspace` + `policy.publish` · `hr.policySummaries`, `shared.policies`

- **Goal** Review versions and supplied acknowledgment totals.
- **Read first** `pages/HR/HRPages.jsx`, `pages/HRPolicies/HRPolicies.jsx`
- **Scope** Show version, audience labels, effective date and available totals. Preview publishing with final actions disabled.
- **Out of scope** Publishing, archiving, generating acknowledgments or listing real readers.
- **Done when** Published versions agree with E11. Missing totals remain unknown and no preview changes visibility. [Completion checks](#completion-checks) pass.
- **Next** [H09 HR requests](#h09-hr-requests)

### H09 HR requests

`#/people-requests` · `hr.workspace` + `hr.request.read` · PLACEHOLDER, no data

- **Goal** Explain that HR request handling is unavailable.
- **Read first** `pages/HR/HRPages.jsx`, `pages/PageStub/PageStub.jsx`
- **Scope** Keep the guarded export and show PageStub with plain guidance and a permitted way back.
- **Out of scope** Fictional case queue, case details or an intake workflow.
- **Done when** The authorized view explains the gap without sample cases. A denied user still sees the normal access error. [Completion checks](#completion-checks) pass.
- **Next** [H10 HR reports](#h10-hr-reports)

### H10 HR reports

`#/people-reports` · `hr.workspace` + `hr.report.read` · `hr.reports`, `hr.employmentSummaries`, `hr.leaveLedger`

- **Goal** Read supported HR summaries.
- **Read first** `pages/HR/HRPages.jsx`, `data/nav.js`
- **Scope** Derive headcount by department from supplied employment rows or use explicit totals. Show leave and turnover only with sufficient period data.
- **Out of scope** Hardcoded metrics, private drill-down or support analytics.
- **Done when** Every figure has a source and period. Missing turnover or leave data never becomes zero. [Completion checks](#completion-checks) pass.
- **Next** [S01 Queue inbox](#s01-queue-inbox)

## Support Agent

### S01 Queue inbox

`#/queues` · `support.workspace` + `ticket.triage` · `support.queueTickets`, `shared.ticketCategories`

- **Goal** Inspect tickets in the supplied queue view.
- **Read first** `pages/Support/SupportPages.jsx`, `pages/Helpdesk/Helpdesk.jsx`
- **Scope** Search ID and subject. Show requester label, category, queue, priority, status and assignment. Explain disabled claim or assignment.
- **Out of scope** Granting queue access, claiming tickets or treating a task as a ticket.
- **Done when** Inbox counts use the intended supplied set. Assignment previews leave the queue and S02 unchanged. [Completion checks](#completion-checks) pass.
- **Next** [S02 Assigned tickets](#s02-assigned-tickets)

### S02 Assigned tickets

`#/assigned-tickets` · `support.workspace` + `ticket.assigned` · `support.assignedTickets`

- **Goal** Review assigned work and preview agent responses.
- **Read first** `pages/Support/SupportPages.jsx`, `pages/Helpdesk/Helpdesk.jsx`
- **Scope** Show supplied ticket details and public-safe example messages. Separate reply and internal-note draft labels. Disable send, save and status update.
- **Out of scope** Persisting notes, exposing drafts to requesters or sending messages.
- **Done when** Closing the draft clears it. No note appears in E10 and the recorded ticket status stays unchanged. [Completion checks](#completion-checks) pass.
- **Next** [S03 SLAs and escalations](#s03-slas-and-escalations)

### S03 SLAs and escalations

`#/escalations` · `support.workspace` + `ticket.escalate` · `support.escalations`

- **Goal** Identify tickets with supplied SLA flags.
- **Read first** `pages/Support/SupportPages.jsx`, `data/nav.js`
- **Scope** Use explicit snapshot classifications, owner labels and as-of times. Count flagged rows and explain unavailable escalation.
- **Out of scope** Live timers, escalation delivery or deriving breaches from display strings.
- **Done when** Counts match classified records and unclassified tickets never imply a met SLA. [Completion checks](#completion-checks) pass.
- **Next** [S04 Knowledge base](#s04-knowledge-base)

### S04 Knowledge base

`#/knowledge-base` · `support.workspace` + `knowledge.read` · `support.articles`

- **Goal** Read published support articles.
- **Read first** `pages/Support/SupportPages.jsx`, `data/nav.js`
- **Scope** Show approved text, categories and dates. Remove the inert editor. Keep knowledge.manage as the additional gate if any existing edit preview is retained.
- **Out of scope** New authoring, drafts in published results or policy management.
- **Done when** Only published articles are readable. Knowledge read alone cannot expose an editing control. [Completion checks](#completion-checks) pass.
- **Next** [S05 Queue analytics](#s05-queue-analytics)

### S05 Queue analytics

`#/queue-analytics` · `support.workspace` + `queue.report.read` · `support.reports`, `support.queueTickets`

- **Goal** Explain queue performance from supplied records.
- **Read first** `pages/Support/SupportPages.jsx`, `data/nav.js`
- **Scope** Break down available open, breached and resolved totals. Show response time or SLA rates only when supported by matching data.
- **Out of scope** Hardcoded service metrics or granting reporting through an HR capability alone.
- **Done when** Displayed periods and queues match supplied coverage. Missing inputs cannot produce percentages. [Completion checks](#completion-checks) pass.
- **Next** [A01 Invitations and accounts](#a01-invitations-and-accounts)

## System Administrator

### A01 Invitations and accounts

`#/accounts` · `admin.workspace` + `account.read` · Live `staff_administration`, invitation and access services

- **Goal** Preserve account provisioning and eligibility controls.
- **Read first** `pages/Workspace/StaffAdministration.jsx`, `api/staff.api.js`, `server/routes/invitations.routes.js`, `tests/identity.browser.mjs`
- **Scope** Keep accounts mode, delivery and resend with account.invite, transitions with account.deactivate, reason and confirmation. Explain service denial for narrower grants.
- **Out of scope** HR employment editor, permission changes or sending real invitations during preview.
- **Done when** Denied reads stay denied. The existing mocked flow preserves suspension and reconciliation behavior without contacting real recipients. [Completion checks](#completion-checks) pass.
- **Next** [A02 Roles and permissions](#a02-roles-and-permissions)

### A02 Roles and permissions

`#/roles-permissions` · `admin.workspace` + `role.assign` · Live role administration

- **Goal** Preserve existing audited role administration.
- **Read first** `pages/Workspace/RoleAdministration.jsx`, `api/auth.api.js`, `tests/rbac.browser.mjs`
- **Scope** Keep account selection, role checkboxes, permission listing, reason, cancel, error handling and access refresh. Verify edits only through retained mocked checks.
- **Out of scope** Changing any actual role or grant, adding a role model or bypassing last-admin protection.
- **Done when** Existing authorization checks still exercise the real UI path and denied changes never show success. [Completion checks](#completion-checks) pass.
- **Next** [A03 Organization configuration](#a03-organization-configuration)

### A03 Organization configuration

`#/organization-configuration` · `admin.workspace` + `org.configure` · PLACEHOLDER, no data

- **Goal** Explain unavailable organization configuration.
- **Read first** `pages/Admin/AdminPages.jsx`, `pages/PageStub/PageStub.jsx`
- **Scope** Keep the guarded component and show PageStub instead of sample departments and local save.
- **Out of scope** Department editing here or cross-linking to unauthorized HR actions.
- **Done when** No fake configuration is shown and H04 retains its separate real department action. [Completion checks](#completion-checks) pass.
- **Next** [A04 Feature flags](#a04-feature-flags)

### A04 Feature flags

`#/feature-flags` · `admin.workspace` + `feature_flag.manage` · PLACEHOLDER, no data

- **Goal** Prevent a local flag switch from suggesting a rollout.
- **Read first** `pages/Admin/AdminPages.jsx`, `pages/PageStub/PageStub.jsx`
- **Scope** Use PageStub under the existing route and explain flag management is unavailable.
- **Out of scope** Local toggles, config storage, permission substitution or rollout logic.
- **Done when** No operational flag state, toggle or success message appears. [Completion checks](#completion-checks) pass.
- **Next** [A05 Integrations](#a05-integrations)

### A05 Integrations

`#/integrations` · `admin.workspace` + `integration.manage` · PLACEHOLDER, no data

- **Goal** Explain that integration management is unavailable.
- **Read first** `pages/Admin/AdminPages.jsx`, `pages/PageStub/PageStub.jsx`
- **Scope** Use the guarded stub without sample connection states or sync history.
- **Out of scope** Providers, credentials, endpoints or connect actions.
- **Done when** The page offers no connection form, fictional sync status or secret field. [Completion checks](#completion-checks) pass.
- **Next** [A06 Security audit](#a06-security-audit)

### A06 Security audit

`#/security-audit` · `admin.workspace` + `audit.read_security` · Live `get_access_audit` and `get_staff_audit`

- **Goal** Read the existing role and staff security history.
- **Read first** `pages/Workspace/RoleAdministration.jsx`, `api/auth.api.js`, `api/staff.api.js`
- **Scope** Preserve the two protected reads, chronological merge, reasons, actor and target labels, retry and empty state. Correct misleading sample wording.
- **Out of scope** Snapshot audit rows, new audit sources or record changes.
- **Done when** Both sources stay read-only. A failed source is reported without presenting invented or incomplete history as complete. [Completion checks](#completion-checks) pass.
- **Next** [A07 System health](#a07-system-health)

### A07 System health

`#/system-health` · `admin.workspace` + `system.health` · PLACEHOLDER, no data

- **Goal** Avoid presenting fictional monitoring as live status.
- **Read first** `pages/Admin/AdminPages.jsx`, `pages/PageStub/PageStub.jsx`, `server/app.js`
- **Scope** Use the existing guarded PageStub and explain that operational monitoring is unavailable.
- **Out of scope** Adding health polling, invented jobs or changing existing health routes.
- **Done when** The page makes no claim about API, database or worker health. [Completion checks](#completion-checks) pass.
- **Next** [A08 Fallback leave review](#a08-fallback-leave-review)

### A08 Fallback leave review

`#/fallback-leave-approvals` · `admin.workspace` + `leave.approve_fallback` · `admin.fallbackApprovals`

- **Goal** Inspect only explicitly fallback-routed examples.
- **Read first** `pages/Admin/AdminPages.jsx`, `docs/attendance-leave-slice-contract.md`
- **Scope** Show supplied fallback cases, dates and hours. Permit unsaved decision review and disable approval or rejection.
- **Out of scope** Company-wide leave history, HR attendance, fallback configuration or decisions.
- **Done when** Ordinary manager cases are absent. No action changes requests, ledgers or another page. [Completion checks](#completion-checks) pass.
- **Next** [C01 cleanup review](../execution-roadmap.md#execution-order)
