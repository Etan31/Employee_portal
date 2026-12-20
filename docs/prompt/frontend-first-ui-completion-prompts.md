# Frontend-first UI completion prompt pack

This pack covers the shared pages, Manager, HR Administration, Support Operations, System Administration, global controls, and final verification.

## How to use this pack

For each session, copy:

1. The **Shared instructions** below.
2. One prompt card.
3. Any completed foundation decisions relevant to that card.

Run the foundation cards first. Then complete the page cards in the suggested order. Each card has its own **Goal, Read First, Scope, Out of Scope, and Done When**; the shared instructions apply to every card.

### Shared instructions

> **Goal:** Complete the specified frontend page or shared capability while preserving the Nexus visual identity and existing live behavior.
>
> **Read First:** Read `PRODUCT.md`, `DESIGN.md`, `docs/frontend-role-ui-spec.md`, `docs/permission-matrix-and-glossary.md`, `docs/ui-control-inventory.md`, and the files listed in the card. Treat `docs/frontend-ui-audit.md` and the existing prompt pack as historical guidance; verify claims against current code. Use the installed `ui-ux-pro-max` skills where relevant to the UI work.
>
> **Scope:** Use a clearly labeled, fully isolated demo mode with fictional personas and records. Demo changes share state across the relevant demo pages, survive refresh and persona changes in the same tab, and reset when the tab session ends. Provide a manual demo reset. Keep live mode's existing integrations intact.
>
> Apply the approved demo rules:
>
> - Employees can edit their own demo personal and emergency-contact details.
> - Managers can immediately change their direct reports' demo job title, department, reporting line, leave balance, and attendance, with a reason and visible history.
> - HR can manage demo employee and HR records within its scope.
> - Demo leave goes to the manager or designated fallback approver.
> - Employee demo tickets go to Support.
> - System Administration and HR Administration remain distinct workspaces.
>
> Use stable IDs, a shared source for each demo entity, clear status labels, and role-scoped selectors. Keep personal fields out of general directory and organization views. Demo authorization is a presentation and workflow simulation, not backend security.
>
> Complete relevant loading, empty, error, validation, denied, success, keyboard, focus, and responsive states. Preserve form input after failed validation. Use existing project dependencies and `pnpm`.
>
> **Out of Scope:** No new backend/API integration, schema or migration changes, deployment changes, new dependencies, live permission-grant changes, or commits. Never send demo writes to live services or mix fictional and real records in one demo view. Do not simulate a real email, file upload, integration, health check, or server persistence.
>
> **Done When:** The card's acceptance checks pass, live behavior is preserved, demo data is labeled, no relevant control silently discards input, and `pnpm build` plus relevant targeted checks pass. Record deferred backend requirements clearly. In `docs/activity-log.md`, record changes using only the necessary wording in the format `Mistake | Why it mattered | Fix`. Do not claim a cross-page UI flow is verified until the participating page cards are complete.
>
> **Execution note:** Use one card per session by default. Cards sharing a component or stylesheet must be coordinated sequentially. A card can verify its shared-state contract before peer pages are complete; Q01 verifies the complete cross-role UI flows.

---

# Foundation

## F01 - Refresh the control inventory

**Goal:** Correct the current-state baseline before implementation.

**Read First:** `client/src/App.jsx`, `client/src/data/nav.js`, `docs/ui-control-inventory.md`, `docs/frontend-ui-audit.md`, all routed page components and `client/src/components/SharedUI.jsx`.

**Scope:** Inventory each route, tab, modal, field, filter, counter, mutation, data source, permission check, and cross-page handoff. Mark current behavior separately from the desired demo behavior. Correct stale banner and Accounts-editor claims.

**Out of Scope:** Application behavior changes or database verification.

**Done When:** Every registered route, hidden route, auth route, error/fallback view, and global shell control has an evidence-based inventory entry with source paths.

## F02 - Isolated demo personas and session boundary

**Goal:** Create a safe, coherent demo mode across all five base roles and multi-role preview.

**Read First:** `client/src/hooks/auth.hooks.jsx`, `client/src/data/demoAccess.js`, `client/src/App.jsx`, `client/src/layouts/DashboardLayout/DashboardLayout.jsx`.

**Scope:** Create related fictional personas with stable employee IDs and reporting relationships. Isolate demo reads and writes from live services, including Profile, directory, org chart, Accounts, Roles, and global search. Keep demo state across refresh and persona switches; add a reset. Preserve the current development-only demo boundary and live authentication.

**Out of Scope:** Changing real authentication, server-side authorization, or production role grants.

**Done When:** Switching among personas preserves shared fictional changes, refresh preserves the tab session, reset restores seeds, and demo interactions make no live data requests or writes.

## F03 - Shared demo state and contracts

**Goal:** Give every simulated workflow one consistent, replaceable frontend data source.

**Read First:** `client/src/hooks/appData.hooks.jsx`, `client/src/data/*`, `client/src/pages/Manager/ManagerPages.jsx`, `client/src/pages/HR/HRPages.jsx`, `client/src/pages/Support/SupportPages.jsx`.

**Scope:** Define stable demo contracts and selectors for employees, private details, departments, attendance events and corrections, leave requests and balance entries, holidays, tickets and messages, tasks, policies and acknowledgments, notifications, and change history. Normalize IDs, field names, hours, and status values. Handle the existing provider remount on persona change. Add targeted tests for transitions and role scoping.

**Out of Scope:** SQL design, server persistence, or wiring every page in this card.

**Done When:** Shared operations update only fictional records, preserve relationships, report invalid transitions, survive session refresh, and can be consumed independently by subsequent page cards.

## F04 - Shell, shared controls, and demo visibility

**Goal:** Complete the global shell and make demo status unmistakable.

**Read First:** `client/src/layouts/DashboardLayout/DashboardLayout.jsx`, `client/src/components/SharedUI.jsx`, `client/src/data/nav.js`, `client/src/utils/access.js`.

**Scope:** Complete workspace and persona switching, navigation, global search, notifications, profile menu, mobile drawer, shared tables, panels, and dialogs. Use demo people in demo search. Replace the single globally dismissible demo notice with a persistent, accurate mode indicator. Scope demo notifications to the selected persona.

**Out of Scope:** New workspaces or server-side permission changes.

**Done When:** Navigation and search respect the current mode and demo scope; dialogs and menus are keyboard usable; demo visibility remains clear after navigation and refresh.

---

# Shared employee-facing pages

## S01 - Dashboard

**Goal:** Make the employee dashboard reflect the same demo data as its source pages.

**Read First:** `client/src/pages/Dashboard/Dashboard.jsx`, `client/src/pages/Workspace/DashboardHome.jsx`, `client/src/data/apps.js`, `client/src/data/requests.js`, `client/src/hooks/useClock.js`.

**Scope:** Connect demo clock state, leave count, calendar preview, notifications, and applicable shortcuts to shared demo state. Make request customization work for the tab session. Clearly disable unsupported request types.

**Out of Scope:** New dashboard backend or unapproved request workflows.

**Done When:** A demo clock or leave change is consistent with Time Management and the dashboard; each request tile navigates or explains its unavailability.

## S02 - My Dashboard

**Goal:** Complete the hidden `#/my-dashboard` employee view without diverging from the shared dashboard.

**Read First:** `client/src/App.jsx`, `client/src/data/nav.js`, `client/src/pages/Dashboard/Dashboard.jsx`, `client/src/pages/Workspace/DashboardHome.jsx`.

**Scope:** Verify route access, selected persona, shared widgets, navigation, and the relationship to `#/dashboard`. Reuse the same data contract and component behavior where appropriate.

**Out of Scope:** Creating a separate redesign or duplicate dashboard store.

**Done When:** Both dashboard entry points show consistent employee data and controls for the selected demo persona.

## S03 - Profile

**Goal:** Complete employee self-service and display authorized employment details.

**Read First:** `client/src/pages/Profile/Profile.jsx`, `client/src/api/auth.api.js`, `client/src/hooks/auth.hooks.jsx`, F03's demo employee contracts.

**Scope:** Retain live display-name editing. In demo mode, provide personal email, phone, address, emergency contact name/relationship/phone, and optional preferred name, pronouns, and date of birth. Show work email distinctly from sign-in email. Display job title, department, manager, staff number, company, start date, timezone, and roles. Clearly identify demo-only fields.

**Out of Scope:** Live personal-data writes, avatar storage, or changing real employment permissions.

**Done When:** Demo self-edits persist in the session; manager/HR demo employment edits appear on the target profile; validation and privacy boundaries are clear.

## S04 - Time Management

**Goal:** Complete a connected demo for leave, attendance, and corrections.

**Read First:** `client/src/pages/TimeManagement/TimeManagement.jsx`, `client/src/data/timeManagement.js`, `client/src/hooks/useClock.js`, `docs/attendance-leave-slice-contract.md`.

**Scope:** Connect demo clock punches, attendance history, correction requests, leave types, hour-based balances, leave submission, status/history, and cancellation to shared state. Route requests to the manager or configured fallback. Treat attachments as simulated metadata unless an actual local-only interaction is provided and clearly labeled.

**Out of Scope:** Calling attendance/leave RPCs or uploading files.

**Done When:** A demo request and correction produce correctly scoped shared records; clock state matches Dashboard; approval effects can be verified after M03/M04.

## S05 - Task Box

**Goal:** Complete employee demo task creation and management.

**Read First:** `client/src/pages/TaskBox/TaskBox.jsx`, `client/src/data/tasks.js`, `client/src/data/people.js`, F03's task contract.

**Scope:** Connect create, detail, status, assignment, priority, labels, due date, and filters to shared demo tasks. Include `Urgent` in the relevant filter. Validate the create form and label attachment metadata accurately.

**Out of Scope:** A task backend or actual file upload.

**Done When:** A created or updated demo task appears for the appropriate persona and can be verified in Team Tasks after M05.

## S06 - Employees

**Goal:** Complete the directory in live and isolated demo modes.

**Read First:** `client/src/pages/Employees/Employees.jsx`, `client/src/api/staff.api.js`, F03's employee selectors.

**Scope:** Preserve the live directory. In demo mode, show work-safe fields from fictional employees; complete search, department filtering, empty results, and selected-person detail. Reflect authorized job, department, and manager changes.

**Out of Scope:** Showing private contact, emergency, or personal details in the shared directory.

**Done When:** Search and filters work against the active mode, and a demo employment edit appears for the correct employee.

## S07 - Calendar

**Goal:** Make calendar filters and demo leave/holiday events consistent.

**Read First:** `client/src/pages/Calendar/Calendar.jsx`, `client/src/data/calendarEvents.js`, F03's leave and holiday selectors.

**Scope:** Connect demo leave and holidays to shared state; fix "My Team Leave," which currently does not filter by team. Separate leave type from approval status. Complete date navigation, accessible event detail, and empty states.

**Out of Scope:** A live calendar API or unapproved event creation.

**Done When:** Demo personal, team, and pending filters show the correct scoped events, and approved leave/holidays match their source records.

## S08 - HR Policies

**Goal:** Complete the employee demo policy library and acknowledgment flow.

**Read First:** `client/src/pages/HRPolicies/HRPolicies.jsx`, `client/src/data/policies.js`, `client/src/pages/HR/HRPages.jsx`.

**Scope:** Connect search, category filters, policy detail, version, audience, and demo acknowledgment to shared demo policy state. Make download available only if it actually produces a local file.

**Out of Scope:** Real policy publishing, document storage, or legal-content claims.

**Done When:** An employee can find and acknowledge an applicable demo policy; the shared acknowledgment can be verified in H08.

## S09 - Helpdesk

**Goal:** Connect employee demo tickets to Support.

**Read First:** `client/src/pages/Helpdesk/Helpdesk.jsx`, `client/src/data/helpdesk.js`, `client/src/pages/Support/SupportPages.jsx`.

**Scope:** Save the entered subject, category, priority, and description in shared demo state. Add ticket detail, status history, search, and applicable filters. Correct FAQ claims that do not match the active UI.

**Out of Scope:** A ticket backend, real email, or an HR/Manager ticket inbox.

**Done When:** A submitted demo ticket is searchable by the requester and becomes available to the Support demo queue after U01.

## S10 - Org View

**Goal:** Keep the live org chart and complete the fictional demo hierarchy.

**Read First:** `client/src/pages/Organization/Organization.jsx`, `client/src/components/OrgChartView/OrgChartView.jsx`, `client/src/utils/staff-tree.js`, `client/src/utils/orgData.js`.

**Scope:** Use shared demo reporting lines, complete search and accessible tree/list controls, and handle missing managers and cycles without losing people. Reject invalid demo reporting-line changes upstream.

**Out of Scope:** Editing private employee details from Org View.

**Done When:** A valid demo reporting-line change appears in the chart; cyclic or orphaned data cannot break or silently hide the organization.

## S11 - Settings

**Goal:** Make preference behavior and persistence understandable.

**Read First:** `client/src/pages/Settings/Settings.jsx`, `client/src/data/settings.js`, `client/src/utils/format.js`, global notification components.

**Scope:** Complete date/time and notification preferences, observable preview behavior, reset, and honest persistence labels. Keep demo-persona preferences scoped to the session; preserve existing live-mode device-local behavior unless explicitly changed later.

**Out of Scope:** Notification delivery, account-security operations, or server preferences.

**Done When:** Every retained preference has an observable local effect or an explicit unavailable state; demo personas do not overwrite each other's settings.

## S12 - Login and invitation

**Goal:** Verify the existing authentication UI and make demo entry/exit understandable.

**Read First:** `client/src/pages/Login/Login.jsx`, `client/src/pages/Workspace/AcceptInvitation.jsx`, `client/src/components/ProtectedRoute/ProtectedRoute.jsx`, `client/src/hooks/auth.hooks.jsx`.

**Scope:** Check labels, autocomplete, loading, validation, error feedback, return navigation, and demo-mode exit. Preserve the existing live login and invitation calls.

**Out of Scope:** New authentication providers, invitation backend, or production demo access.

**Done When:** Live auth flows remain intact, invalid states are understandable, and demo entry/exit is clearly differentiated from real sign-in.

---

# Manager workspace

All cards below also read `client/src/pages/Manager/ManagerPages.jsx` and F03's relevant demo selectors.

## M01 - Team Overview

**Goal:** Give managers a scoped demo team view and authorized editing.

**Read First:** Manager source, `client/src/data/nav.js`, S03, S06, and S10.

**Scope:** Complete direct-report search, details, job title, department, and reporting-line edits. Require a reason and record history. Validate self-management and cycles.

**Out of Scope:** Editing non-direct reports or exposing private employee fields.

**Done When:** A valid change updates shared demo employee data; profile, directory, and org views can display it after their cards are complete.

## M02 - Team Calendar

**Goal:** Show the manager's scoped demo leave calendar.

**Read First:** Manager source, S07, and shared leave/holiday selectors.

**Scope:** Complete date navigation and employee filtering over direct-report approved leave and demo holidays.

**Out of Scope:** Company-wide private leave details or real calendar integration.

**Done When:** A manager sees the correct direct-report events and cannot see unrelated employees' private leave details.

## M03 - Leave Approvals

**Goal:** Complete the demo manager approval workflow.

**Read First:** Manager source, S04, and F03's leave transition contract.

**Scope:** Show routed pending requests, detail, approval, rejection reason, decision history, balance effects, and employee notification. Prevent duplicate decisions and self-approval.

**Out of Scope:** Changing live approval routing or calling RPCs.

**Done When:** Approve and reject produce distinct shared outcomes; the employee's demo status and applicable balance update correctly.

## M04 - Attendance Exceptions

**Goal:** Complete manager demo attendance review and direct-report updates.

**Read First:** Manager source, S04, H03, and F03's attendance contract.

**Scope:** Separate exceptions from correction requests. Implement distinct approve/reject outcomes and reasoned attendance edits with history. Scope all actions to direct reports.

**Out of Scope:** Live punch edits or new attendance APIs.

**Done When:** Rejection does not create an approved correction; an approved or edited demo record is visible in the employee's attendance history.

## M05 - Team Tasks

**Goal:** Connect the team task view to the shared demo task model.

**Read First:** Manager source, `client/src/pages/TaskBox/TaskBox.jsx`, F03's task contract.

**Scope:** Complete assignee filters, task details, status updates, and reassignment using demo employee IDs.

**Out of Scope:** Live task services or cross-team assignment.

**Done When:** Reassigning a demo task changes the appropriate employee Task Box and team counts.

## M06 - Team Reports

**Goal:** Replace disconnected demo report figures with scoped derived metrics.

**Read First:** Manager source, F03's attendance, leave, and task selectors.

**Scope:** Make date filters affect the displayed data; derive attendance, leave, and task metrics from shared demo records. Disable export unless it produces the displayed local data.

**Out of Scope:** Analytics APIs or invented business definitions.

**Done When:** Changing the range or a relevant demo record changes the corresponding report, with definitions visible.

---

# HR Administration workspace

All cards below also read `client/src/pages/HR/HRPages.jsx`, `client/src/data/nav.js`, and F03's relevant demo contracts.

## H01 - People Directory

**Goal:** Complete the HR demo people directory and editing entry point.

**Read First:** HR source, `client/src/pages/Workspace/StaffAdministration.jsx`, S03, S06.

**Scope:** Provide employee search, department/status filters, detail, and authorized demo employment editing. Do not direct users to the currently accounts-only editor as though it were an HR editor.

**Out of Scope:** New live staff writes or private data in general directory views.

**Done When:** HR demo edits update the selected employee and are available to the related profile and directory views.

## H02 - Employee Records

**Goal:** Complete the demo per-employee record.

**Read First:** HR source, S03, F03's employee, leave, and history contracts.

**Scope:** Complete employee selection and identity, employment, leave, document, and history tabs. Clearly mark unsupported document storage. Respect the agreed demo field visibility.

**Out of Scope:** Actual document upload or new live private-data endpoints.

**Done When:** The selected demo employee's fields, leave, and change history match the shared records.

## H03 - Attendance Administration

**Goal:** Complete HR's demo attendance view and authorized updates.

**Read First:** HR source, S04, M04, and F03's attendance selectors.

**Scope:** Complete employee/date/department filters, record detail, reasoned demo corrections or edits, and history.

**Out of Scope:** Live payroll, live punch editing, or attendance RPC wiring.

**Done When:** An HR demo update appears for the correct employee and is traceable in shared history.

## H04 - Employee Lifecycle

**Goal:** Make demo lifecycle stages consistent across people views.

**Read First:** HR source, `client/src/pages/Workspace/StaffAdministration.jsx`, F03's employee contract.

**Scope:** Complete supported demo onboarding/offboarding transitions, confirmation, reason, and history. Clearly distinguish demo employment status from account status.

**Out of Scope:** Sending real invitations or changing real account eligibility.

**Done When:** A demo lifecycle transition is reflected consistently in HR records and relevant demo counters.

## H05 - Leave Policies

**Goal:** Complete a usable demo leave policy editor.

**Read First:** HR source, S04, and F03's leave-type and policy contracts.

**Scope:** Complete type selection, policy inputs, validation, save, and visible active settings. Use hours consistently.

**Out of Scope:** Accrual jobs or live policy RPCs.

**Done When:** A saved demo policy updates the applicable demo leave options and invalid inputs show clear errors.

## H06 - Leave Adjustments

**Goal:** Make demo balance adjustments accurate and traceable.

**Read First:** HR source, S04, M01, and F03's leave-balance ledger.

**Scope:** Select employee and leave type by stable ID; show the selected balance; require signed hours and a reason; save a history entry. Fix the current global-last-ledger-row "before" calculation.

**Out of Scope:** Live balance writes or bulk adjustments.

**Done When:** Before/after values belong to the selected employee and leave type, and the employee demo balance reflects the adjustment.

## H07 - Holiday Calendar

**Goal:** Complete demo holiday management.

**Read First:** HR source, S07, M02, and F03's holiday contract.

**Scope:** Complete add/edit, year filtering, validation, duplicate feedback, and shared calendar display.

**Out of Scope:** Live holiday RPCs or automatic external holiday synchronization.

**Done When:** A saved demo holiday appears in the relevant employee and manager calendars.

## H08 - Policies & Acknowledgments

**Goal:** Connect demo HR policy administration to employee policy views.

**Read First:** HR source, `client/src/data/policies.js`, S08.

**Scope:** Complete demo publish/archive, version, audience, and acknowledgment counts. Ensure published records and acknowledgments come from shared state.

**Out of Scope:** Real publishing, legal review, or document storage.

**Done When:** An applicable demo policy and its acknowledgment count agree between HR and employee views.

## H09 - HR Requests

**Goal:** Complete the retained HR demo request queue.

**Read First:** HR source, F03's request contract, `client/src/data/requests.js`.

**Scope:** Add meaningful search/filter, detail, assignment, and status actions for explicitly supported fictional HR requests. Link to separate leave or ticket workflows rather than conflating them.

**Out of Scope:** Inventing live request types or routing Helpdesk tickets to HR.

**Done When:** Actions update the selected shared demo request and unrelated workflows remain separate.

## H10 - People Reports

**Goal:** Derive HR demo reports from shared records.

**Read First:** HR source, H01, H03, H06, and shared selectors.

**Scope:** Derive headcount, department, attendance, and leave figures; make applicable filters affect the data. Label metrics whose definition or source remains unavailable.

**Out of Scope:** Live analytics, payroll metrics, or invented turnover history.

**Done When:** Report totals agree with the filtered shared demo records.

---

# Support Operations workspace

All cards below also read `client/src/pages/Support/SupportPages.jsx`, S09, and F03's ticket contract.

## U01 - Queue Inbox

**Goal:** Make employee-created demo tickets available to Support.

**Read First:** Support source, `client/src/pages/Helpdesk/Helpdesk.jsx`, `client/src/data/helpdesk.js`.

**Scope:** Complete search, category/status/priority filters, ticket detail, and "Assign to me" over shared demo tickets.

**Out of Scope:** A ticket backend or real SLA commitments.

**Done When:** A new employee demo ticket appears in the queue and assignment updates the shared ticket.

## U02 - My Assigned Tickets

**Goal:** Complete assigned-ticket demo management.

**Read First:** Support source, U01, F03's ticket-message and history contracts.

**Scope:** Complete assigned-list filtering, detail, status updates, resolution, requester-visible replies, and separately scoped internal notes.

**Out of Scope:** Real message delivery or backend note permissions.

**Done When:** A Support demo status or public reply appears on the employee's ticket; internal notes remain Support-only in the demo.

## U03 - SLAs & Escalations

**Goal:** Make demo escalation controls consistent with ticket state.

**Read First:** Support source, U01, U02, F03's ticket contract.

**Scope:** Add meaningful demo filtering, escalation reason/action, and shared ticket status. Label sample SLA values and definitions.

**Out of Scope:** A live SLA engine or operational guarantees.

**Done When:** Escalating a demo ticket updates its queue and detail views, and sample SLA information is not presented as live.

## U04 - Knowledge Base

**Goal:** Complete demo knowledge browsing and editing.

**Read First:** Support source, F03's knowledge/article contract, S09 FAQ content.

**Scope:** Complete search, article detail, authorized demo editing, draft/published labels, and empty results.

**Out of Scope:** Real publication, document storage, or automatic policy synchronization.

**Done When:** A demo article edit is visible in the appropriate demo view and remains clearly simulated.

## U05 - Queue Analytics

**Goal:** Derive demo support metrics from shared tickets.

**Read First:** Support source, U01-U03, F03's ticket selectors.

**Scope:** Complete applicable queue/date filters and derive open, assigned, escalated, and resolved counts. Label any metric without enough evidence as unavailable.

**Out of Scope:** Live reporting APIs or fabricated response-time calculations.

**Done When:** Ticket assignment, escalation, resolution, and filters change the relevant demo figures.

---

# System Administration workspace

All cards below also read `client/src/pages/Admin/AdminPages.jsx`, `client/src/data/nav.js`, and F03's relevant demo contracts.

## A01 - Accounts

**Goal:** Preserve real account administration while adding an isolated demo experience.

**Read First:** `client/src/pages/Workspace/StaffAdministration.jsx`, `client/src/api/staff.api.js`, `client/src/App.jsx`.

**Scope:** Verify the current accounts-only mode, invitations, access transitions, feedback, and demo account equivalents. Keep employment editing in the authorized HR/Manager demo flows rather than assuming the live Accounts route exposes it.

**Out of Scope:** Real staff-editor expansion, invitation delivery changes, or real permission changes.

**Done When:** Demo account actions affect fictional records only and existing live account actions remain intact.

## A02 - Roles & Permissions

**Goal:** Preserve live role administration and complete fictional role simulation.

**Read First:** `client/src/pages/Workspace/RoleAdministration.jsx`, `client/src/api/auth.api.js`, `client/src/data/demoAccess.js`.

**Scope:** Provide demo role assignment, reasons, and simulated history; refresh the affected persona's demo navigation and controls. Preserve the existing live role flow.

**Out of Scope:** Changing real role grants, RLS, or server enforcement.

**Done When:** Demo role changes affect only fictional personas and do not call live role-write services.

## A03 - Organization Configuration

**Goal:** Make demo organization configuration coherent.

**Read First:** Admin source, S06, S10, and F03's department contract.

**Scope:** Complete supported demo department name/parent edits and validation; reflect them in related demo views. Replace the current "Save" behavior that only closes the panel.

**Out of Scope:** Live department writes or company branding upload.

**Done When:** A valid demo change updates the shared department; invalid hierarchy changes are rejected.

## A04 - Feature Flags

**Goal:** Make sample flag controls truthful and usable.

**Read First:** Admin source and F03's demo configuration contract.

**Scope:** Complete local toggle feedback and explain whether each flag changes an actual demo behavior. Keep demo flag state isolated.

**Out of Scope:** Live flag evaluation or rollout infrastructure.

**Done When:** No toggle implies it changes production behavior, and each retained control has an observable, accurately described result.

## A05 - Integrations

**Goal:** Complete the integration placeholder experience without implying real connections.

**Read First:** Admin source and shared detail-panel components.

**Scope:** Complete integration detail, empty/error presentation, and any explicitly simulated controls. Label simulated state.

**Out of Scope:** OAuth, credentials, real connect/disconnect, or secret storage.

**Done When:** No card presents a fictional integration as genuinely connected.

## A06 - Security Audit

**Goal:** Preserve the real read-only audit and provide separate demo history.

**Read First:** `client/src/pages/Workspace/RoleAdministration.jsx`, F03's demo history contract.

**Scope:** Keep live audit reads intact. In demo mode, show scoped fictional actor, action, target, reason, and timestamp for relevant changes. Add meaningful local filters.

**Out of Scope:** Live audit writes, deletion, or retention changes.

**Done When:** Demo employment, balance, attendance, and role changes can be traced without mixing in live audit rows.

## A07 - System Health

**Goal:** Present system-health placeholders honestly.

**Read First:** Admin source and shared metric/table components.

**Scope:** Label sample services and jobs; complete detail or refresh controls only if their simulated behavior is explicit.

**Out of Scope:** Real service probes, incident management, or fabricated live uptime.

**Done When:** A user can distinguish sample status from a real health check on every card.

## A08 - Fallback Leave Approvals

**Goal:** Complete demo fallback assignment and decision handling.

**Read First:** Admin source, S04, M03, and F03's leave-routing contract.

**Scope:** Select a fictional fallback approver, route applicable requests, and complete approve/reject with reasons and history.

**Out of Scope:** Changing real approval routing or calling fallback RPCs.

**Done When:** A demo request without an available manager reaches the configured fallback and the decision updates shared employee leave state.

---

# Final verification

## Q01 - Cross-role workflow verification

**Goal:** Prove that the completed demo behaves coherently across personas.

**Read First:** F01-F04, the completed page cards, and the refreshed control inventory.

**Scope:** Exercise:

1. Employee personal edit and Manager/HR employment edits.
2. Manager reporting-line change and cycle rejection.
3. Leave submission, manager approval, fallback approval, rejection, cancellation, balances, calendar, and notifications.
4. Attendance clock, correction approval/rejection, and reasoned Manager/HR edits.
5. Employee ticket creation, Support assignment, public update, internal note, and resolution.
6. Task reassignment, policy acknowledgment, holiday updates, role changes, and audit history.
7. Persona switch, refresh, manual reset, and live/demo isolation.

**Out of Scope:** Production data, database changes, or real delivery integrations.

**Done When:** The flows pass in the browser with fictional personas; relevant targeted automated checks pass; failures and deferred backend requirements are recorded.

## Q02 - Whole-project control and accessibility sweep

**Goal:** Verify every page and shared control against the refreshed inventory.

**Read First:** `docs/ui-control-inventory.md`, `client/src/data/nav.js`, `client/src/App.jsx`, shared components, and the completed cards.

**Scope:** Check every route, hidden route, workspace home, modal, table action, filter, counter, menu, empty/error/denied state, keyboard path, and responsive layout. Check that demo indicators remain visible and live integrations remain intact.

**Out of Scope:** A new redesign, backend implementation, or unrelated cleanup.

**Done When:** Each inventoried control is working, clearly unavailable with a reason, or explicitly recorded as deferred; `pnpm build` and relevant tests pass.

---

## Suggested execution order

1. **F01 -> F02 -> F03 -> F04**
2. **S03, S06, S10, M01, H01, H02** - employee identity and reporting.
3. **S04, M03, M04, H03, H05-H07, A08, S07, M02** - leave and attendance.
4. **S09 -> U01 -> U02 -> U03 -> U05** - Helpdesk and Support.
5. **S05 -> M05 -> M06**, then **S08 -> H08**, then remaining HR pages.
6. Remaining shared and System Administration pages.
7. **Q01 -> Q02**.

The individual cards can validate their shared-state behavior as they are completed; the final cross-role checks run after all participating pages exist. SQL and live integration work remain a separate later phase.
