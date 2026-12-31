# Activity Log

Append significant changes as a dated heading and 1–3 short bullets: what changed,
how it was fixed, and why it mattered. Keep material blockers; omit routine test
reports, repeated details and filler. Skip no-change prompts. Use this file for
routine change records; create separate reports only when explicitly requested.

---

## 2026-07-07 — Codebase audit against CLAUDE.md: findings + fixes

- Removed personal-data console logs and added shared client/server loggers to prevent sensitive information leaking into browser output.
- Removed the unused `path` package and conflicting lockfiles, and reused one Supabase admin client to reduce dependency and configuration errors.
- Added startup environment validation, security headers and request limits; corrected setup documentation so failures surface early and deployments use accurate instructions.

## 2026-07-07 — ESLint config: add Node env for the server

- Separated browser and Node lint rules, excluded generated tooling and corrected unused error arguments, eliminating false server errors while retaining relevant checks.

## 2026-07-07 — Dynamic error/auth pages (400/401/403/404/500/502/503/504)

- Added shared error pages and an error boundary with permission-aware recovery links, making failures and sign-in requirements visible.
- Checked routes against the full registry before permission filtering, fixing unknown URLs rendered as Dashboard stubs and enabling correct 403 responses.

## 2026-10-15 — RBAC and role workspaces

- Added database-backed permissions, multiple role assignments and guarded workspaces for all five roles; login now waits for verified access and rejects inactive or unassigned accounts.
- Added audited role administration, protected the last administrator and restricted profile edits to personal fields, preventing unintended access or administrator lockout.

## 2026-10-15 — RBAC migration compatibility fix

- Made migration 006 accept existing role-code columns and constraints while preserving populated codes, allowing upgrades without schema conflicts or lost role identifiers.

## 2026-10-15 — RBAC migration retry support

- Reused compatible tables and indexes on migration retries; seed grants only for newly created assignment tables so reruns preserve existing assignments and revoked access.

## 2026-10-15 — Existing RBAC schema conversion

- Converted legacy permission UUIDs and assignment columns to the expected RBAC schema, with orphan and conflict checks to preserve assignments and reject unsafe conversions.

## 2026-10-15 — RBAC initialization and compatibility hardening

- Added one-time seed and backfill markers so migration retries preserve later role removals.
- Aligned grantor references with Auth users, checked admin status through `role.assign` and limited profile reads to safe fields, tightening identity and authorization boundaries.

## 2026-10-15 — Role-specific login authorization

- Added migration 007 to supply missing HR and Support grants without resetting existing roles; validated client/API access responses and child-route permissions so those roles enter only authorized workspaces.

## 2026-10-15 — Protected route wrapper and shared dashboard URL

- Added `ProtectedRoute` checks before page mounting and a shared `#/dashboard` entry with permission-checked workspace switching, preserving valid navigation while blocking unauthorized pages.

## 2026-10-15 — Identity foundation and invitation lifecycle

- Added migration 008 for company, staff, private-record and invitation data; connected directory/profile/team views to protected records and separated HR access from system administration.
- Added verified invitation acceptance, audited lifecycle actions and retryable Auth-ban synchronization, keeping account eligibility database-controlled during Auth outages. Deployment and email/worker setup remained pending.

## 2026-11-27 — Phase 0 artifacts and permission gap migration

- Documented permission ownership and attendance/leave contracts; migration 009 added missing notification, knowledge, feature-flag and HR-attendance grants and aligned navigation checks.
- Applied new grants once so migration retries cannot restore revoked access or broaden existing roles.

## 2026-11-28 — Attendance/leave slice backend

- Added migration 010 with protected attendance and leave tables, RPCs and audit events, providing a backend contract for clocking, corrections and approvals.
- Enforced hourly balances, overlap and self-approval checks, scoped fallback approval and night-shift dates; approval deducts leave once and cancellation restores it.
- Added retry-safe opening balances and policies. Frontend wiring, attachment storage, retention scheduling and live migration application remained pending.

## 2026-11-29 — Frontend-first role UI specification

- Defined all five role interfaces, permission-gated controls and shared page cards before implementation, establishing a consistent frontend scope while preserving existing permission contracts.

## 2026-11-29 — F0 shell, demo access and design tokens

- Added reusable design tokens, shared UI primitives and a dense light shell, giving pages a consistent visual foundation.
- Added development-only capability fixtures and a role switcher for reviewing role layouts while keeping live authentication as the default.

## 2026-12-05 - F7 frontend freeze verification

- Checked role routes and control visibility against capability fixtures to establish a frontend baseline before backend wiring.
- Added visible keyboard focus, 44 px button targets and contained table scrolling, improving keyboard and phone access. Mocked checks did not establish live-backend coverage.

## 2026-12-06 - P0 baseline control inventory and terminology lock

- Mapped controls across all 40 routes and standardized Leave request, Attendance correction, Task, Ticket and Policy terminology so implementation follows one vocabulary.
- Removed misleading demo labels from live-backed pages and made sample-data notices page-specific, clarifying which content is saved.

## 2026-12-07 - F03 shared demo state and contracts

- Added a canonical fictional entity graph with scoped operations for leave, attendance, tasks and people, keeping related demo views consistent.
- Preserved state across persona switches and refreshes; migrated compatible records atomically and retained unmappable data for explicit reset, preventing silent data loss.
- Added draft retention, validation feedback and scoped change history while preserving live service integrations.

## 2026-12-09 - F04 shell, shared controls, and demo visibility

- Synchronized sidebar and dashboard workspace selection and permission-filtered tools; connected demo search and notification reads to shared fictional state for consistent navigation.
- Added keyboard, focus and nested-dialog handling and consolidated shared CSS, improving access and preventing cancellation from discarding surrounding drafts.

## 2026-12-10 - M01 Team Overview

- Connected the demo roster and job, department and manager edits to scoped shared state with reasons and history; rejected reporting cycles and removed transferred staff from the former manager's roster.
- Added draft retention, unsaved-change confirmation and responsive details; contained hidden table labels to fix phone-page overflow.

## 2026-12-20 — P0 frontend planning and prompt helper

- Replaced the roadmap and prompt guide with one-flow execution cards covering all 40 routes, preserving security tests and business code during the staged redesign.
- Disabled the unconditional design Stop hook so ordinary work no longer triggers an unwanted design pass.

## 2026-12-20 — P2 read-only preview asset and loader

- Added a validated fictional JSON snapshot and read-only loader with authorized-route gating, retry and stale-request cancellation, preparing reusable preview data without changing existing page consumers.

## 2026-12-20 — F01 sign-in review blocked

- Recorded that removing persona entry conflicted with retained isolation tests, preventing premature cleanup from bypassing security coverage.

## 2026-12-20 — P1 protection baseline

- Mapped authorization, simulation entry points, provider effects and retained tests; identified legacy workflow conflicts so later redesigns could preserve real security boundaries.

## 2026-12-20 — F01 login entry removal

- Removed the development persona login entry and unused styles after approval; changed browser-test setup to seed the existing role while preserving isolation assertions, separating login cleanup from security coverage.

## 2026-12-21 — Frontend redesign plan finalized

- Finalized P0–P12: preserve authentication, authorization and business source while redesigned screens use static fictional modules and disabled final actions.
- Set the Employee Dashboard as the shared design reference, followed by the shell and five role workspaces, giving implementation a consistent sequence and visual basis.

## 2026-12-21 — P4 F05 notifications

- Replaced mutable notifications with permission-gated static examples, disabled mark-all and guarded Settings navigation, preventing the preview from issuing business operations.
- Reduced spacing and highlighted read rows while retaining 44 px active controls, making notifications easier to scan.

## 2026-12-21 — P2 dashboard review consolidated

- Built a read-only Employee Dashboard with shared attendance, leave and task examples, permission-gated details and an accessible chart table, establishing the reference for shared components.

## 2026-12-21 — P4 F04 search review consolidated

- Replaced live search with permission-gated sample content and a read-only field; disconnected directory requests and result actions while retaining the legacy source, keeping the redesigned panel visual only.

## 2026-12-21 — Concise activity logging

- Consolidated three standalone review reports into this log and updated reusable prompts to record changes here, reducing review-file clutter.

## 2026-12-22 — P5 E02 My profile

- Separated real account context from a fictional work profile and read-only edit dialog; disconnected staff lookups, uploads and writes while preserving the original source, keeping profile previews independent of private records.
- Corrected dialog centering and field alignment for responsive layouts.

## 2026-12-22 — E02 profile tabs

- Grouped profile content into Work & personal, Emergency contacts and Documents tabs with fixed detail previews, making information easier to find without enabling edits or downloads.
- Added keyboard navigation and sticky tabs; corrected cramped badges at 320 px to keep phone layouts readable.

## 2026-12-22 — P5 E03 Employee directory

- Replaced live directory reads with a permission-gated static roster and matching contact dialogs; disabled search and department changes and bypassed the legacy data provider, preventing preview traffic and seed initialization.
- Preserved the original JSX/CSS for unmigrated behavior. Existing browser suites still expect live records and search.

## 2026-12-22 — E03 email copy buttons

- Added accessible copy-icon preview buttons beside work emails without clipboard actions or success feedback, preserving the visual-only directory contract.
- Kept the email ending and button together in text flow, fixing wrapped-address alignment and narrow-screen overflow.

## 2026-12-22 — Activity log cleanup and inventory rules

- Shortened historical entries to changes, fixes and impact. Restricted inventory updates to changed control contracts, reducing repeated details and unnecessary documentation edits.

## 2026-12-22 — E03 work email and Slack

- Grouped work emails with fictional Slack usernames in the existing contact column and added matching Slack details to contact dialogs. Slack chips expose a labeled copy preview without clipboard or messaging behavior; retained the visible View contact action for clarity.
- Tightened the email-to-Slack stack by removing its grid gap and excess email-button height on desktop, keeping touch targets intact.

## 2026-12-22 — E03 directory row spacing

- Added upper-right icon controls for Compact and Comfortable row spacing, with Compact retaining the existing tight layout. Selection changes presentation only, stays in memory and uses labeled buttons with visible pressed states.
- Reduced the controls to 28 px with 16 px icons and tighter grouping, overriding the shared minimum height so the header stays compact.

## 2026-12-22 — Control inventory updates

- Made the control inventory a historical reference and stopped routine updates, keeping change records in the activity log and reducing unnecessary file changes.

## 2026-12-22 — Frontend scalability guidance

- Added rules for separating state, menus, and API adapters, using permissions for visibility, and handling paged data and optional fields. Scoped styles and existing contracts make later integrations easier to add.

## 2026-12-26 — P5 E04 Organization

- Added a fictional reporting chart and indented list using shared directory examples, with an explicit unassigned manager and work details gated by `directory.read`.
- Disconnected the legacy directory-backed chart and provider from the Organization route so preview interactions use only local display state.

## 2026-12-26 — P5 E05 Attendance history

- Added fixed week and month comparisons, responsive punch history and day details using the Employee Dashboard’s attendance sample. Missing punches and unavailable durations stay distinct from zero hours.
- Connected Time management to the attendance preview under `time.self`, bypassing the legacy clock and data provider while preserving the original source.

## 2026-12-26 — P5 E06 Attendance corrections

- Added a Corrections tab with fixed history, affected shifts and original and proposed punches sourced from the attendance examples.
- Added a read-only request form with a labeled example error and a disabled submit action. The existing attendance punches and correction status remain intact after dismissal.
- Kept the Time management heading and tabs visible while the selected panel scrolls, and confined scrolling to the dialog while a form or detail is open.

## 2026-12-26 — E05 attendance boxes

- Made the weekday box layout the default for Attendance history and added a Boxes/List selector. Fixed Good, Action and Missing categories make incomplete shifts easy to spot and open for review.

## 2026-12-26 — E05 attendance calendar

- Made React DayPicker the default Attendance history view. It lays out each month automatically and carries the selected month into List, while recorded dates retain their status and shift details.

## 2026-12-27 — P5 E07 Leave balances and requests

- Added a Leave tab under Time management with dated balances in hours, pending requests, history and December holidays. It shares the Employee Dashboard’s balances and pending request and the Employee Calendar’s holiday dates.
- Added request details, a read-only request form and a cancellation confirmation. Disabled final actions and reused modal focus handling so employees can inspect the workflow without changing records.
- The HR holiday comparison remains open because its current fixture covers May and June. Intercepted sign-in from the Time management URL landed on Dashboard in both the baseline and E07.

## 2026-12-27 — E07 leave request form controls

- Made leave type, requested hours and dates selectable in the request preview. The review path shows the fictional reporting manager, and the multiline reason is required for Family emergency, Other and Unpaid Leave.
- Kept form changes local to the open dialog and submission disabled.

## 2026-12-27 — P5 E08 Calendar

- Added December and January sample months with equal-sized date cells, title tooltips, centered event details and a read-only agenda. The aside shares long weekend examples with Leave.
- Reused the shared holidays and pending leave example, with `time.self` required for leave details. The Calendar route now opens the preview without initializing the legacy calendar or business data provider.
- Kept the Calendar heading visible while the month title, selector, grid, agenda and long weekends scroll within the Calendar content area.

## 2026-12-27 — P5 E09 Task Box

- Added Assigned and Raised sample lists, task details and a read-only creation preview. The existing `task.self` guard protects the route, which now bypasses the legacy Task Box and data provider.
- Shared the Employee Dashboard’s assigned tasks and added dated priority and status examples. Manager Team Tasks still uses a separate legacy fixture, so the M05 comparison remains open.
- Centered the Create task dialog at every viewport width and kept its header reachable while the form scrolls.

## 2026-12-27 — E09 Task Box workflow preview

- Added preview controls for status, requests, search and filters, plus conditional blocker and handover notes and a dated activity timeline.
- The read-only Raised by field now uses the signed-in account, keeping the creator visible alongside the sample task fields.

## 2026-12-27 — P5 E10 Helpdesk

- Replaced the rendered Helpdesk with a permission-gated preview for sample tickets, public conversations and FAQs. The route bypasses the legacy Helpdesk and business data provider.
- Added read-only new-ticket and reply forms with disabled final actions. Helpdesk and the Support lists share the TKT-2002 fixture.
- Live account verification remains open because an authorized Nexus session was unavailable.

## 2026-12-27 — E09 Past ticket references

- Added keyword, assignee, ID and status search across shared sample summaries for resolved and archived Task Box tickets.
- Added temporary links for an existing task or a creation draft so employees can revisit similar outcomes during the preview.

## 2026-12-27 — E10 New ticket dropdowns

- Enabled Category and Priority in the New ticket preview. Selections reset when the modal closes, and submission stays disabled.

## 2026-12-27 — P5 E11 HR policies

- Added a read-only published policy library, article drawer and acknowledgment confirmation behind the existing `policy.read` guard. The route bypasses the legacy policies screen and business data provider.
- Shared the published versions, effective dates and example acknowledgment totals with the HR administration list. Final acknowledgment stays disabled and the sample status remains fixed.
- Real-account verification remains open because Computer Use could not inspect the Firefox Nexus session.

## 2026-12-27 — E11 Category dropdown

- Anchored the category choices beneath their trigger so opening them keeps the policy list in place. Added keyboard and outside dismissal while keeping the choices read-only.

## 2026-12-27 — P5 E12 Settings

- Added sample notification preferences, delivery channels and date and time formats with a fixed example. Kept switches, choices and Save disabled.
- Routed Settings through the existing permission guard without mounting the legacy page or business data provider, so preview interactions leave browser preferences untouched.
- Real-account verification remains open because Computer Use could not inspect the existing Nexus browser session.

## 2026-12-27 — E12 format dropdowns

- Anchored the date format, time format and time zone lists beneath their triggers so opening them keeps the Settings card and example display in place.

## 2026-12-27 — E12 channel tooltips

- Moved the four delivery channel descriptions and examples from the Channels tab to tooltips on the notification matrix headers and removed the tab.

## 2026-12-27 — E04 Organization layout for larger teams

- Use a department picker with headcounts and show one reporting level at a time. Provide a return path for manager drill-downs and contain large teams in a scrollable chart or list.
- Connect each chart’s department or manager to the visible reporting level. Keep unassigned people visible outside the connected hierarchy.

## 2026-12-27 — P6 Manager pages

- Added the Manager dashboard and six team pages. Existing grants control each dashboard section, tool link and task summary.
- Shared a fixed roster, attendance, leave and workload snapshot across the pages so managers see consistent examples in charts, lists and details.
- Kept the previous implementations in source and disconnected the Manager previews from the live data provider. Reviews and assignment forms show disabled final actions.

## 2026-12-27 — Manager Attendance Calendar

- Replaced the exception list with a weekly calendar of team punches. Flags identify affected members and dates, and the Exceptions filter narrows the view to those members.
- Kept the existing route and access checks. Selecting a flag shows recorded punches and any linked correction, with decisions disabled for sample data.

## 2026-12-27 — Team Calendar date picker

- Replaced the two preset weeks with a date picker and previous and next week controls. The toolbar now sits directly above the grid and agenda without a surrounding card.
- The grid and agenda use the same Monday–Friday dates, approved leave and public holidays, including weeks that cross into a new year.

## 2026-12-27 — Manager leave rejection

- Added a required reason and one optional attachment to the rejection dialog. Managers can replace or remove the selected file.
- Closing the preview clears both fields. Sample requests remain unchanged and files stay on the device.

## 2026-12-27 — Manager task list filters

- Added a searchable dropdown for current owners and task IDs, with partial matching, keyboard selection and a clear button.
- The task count and list reflect the filter. The workload summary continues to cover the entire team.

## 2026-12-27 — Team Overview punch issues

- Added a panel with each affected member’s name, date and punch issue for the current sample week. Managers with attendance review access can open the same details as the Attendance Calendar or follow the calendar link.

## 2026-12-28 — HR Administration (P7, H00–H10)

- Replaced the HR tool list and legacy screens with a permission-aware dashboard and ten responsive previews, including work records and a request inbox with case histories.
- Shared the Manager page layout and chart fallback. HR reuses Employee and Manager examples for work identities, attendance, leave, holidays and published policies.
- Kept the original HR implementations in source and disconnected their business data provider. HR forms and confirmations can be inspected without changing records or requesting access.

## 2026-12-29 — Support Operations (P8, S00–S05)

- Added a permission-aware dashboard, queue inbox, assigned tickets, SLA review, published knowledge base and queue analytics using the Manager and HR workspace layout.
- Shared the Employee Helpdesk conversation and FAQ examples with Support. One dated queue snapshot keeps assignments, SLA risks and reporting totals consistent across the six pages.
- Preserved the original screens in source and disconnected the business data provider. Claim, response, escalation and article editor previews leave records unchanged.

## 2026-12-29 — Queue Inbox scrolling

- Anchored screen-reader labels to the scrollable ticket list so rows outside its visible area no longer add blank space below the last card.

## 2026-12-29 — System Administration (P9, A00–A08)

- Added a permission-aware dashboard and eight responsive administration pages using the existing workspace layout. The sidebar keeps the current tool in view when opened from a dashboard link.
- Shared account, invitation, audit and health examples across the pages. Department and staff examples match the other workspaces, and fallback leave cases stay separate from manager approvals.
- Disconnected the remaining business provider and live administration screens while preserving their source. Administrators can inspect changes and confirmations without modifying access, sending invitations or running services.

## 2026-12-29 — Completion and review (P10–P12)

- Connected dashboard links to permitted records, including Task Box and Time Management, and fixed narrow layouts, keyboard focus and recovery across the five workspaces.
- Moved identity requests behind the server so API keys stay out of the browser while account sessions and permission checks continue to work.
- Retired unused pages, assets and simulation code from the client. Consolidated workspace, access and review guidance in the README and separated current tests from earlier business-flow checks.

## 2026-12-30 — Work email password recovery

- Replaced the HR email link with a responsive request, inbox and password reset flow using the existing Supabase identity gateway.
- Kept recovery credentials out of normal portal sessions and added browser tests for expired links, retries and fresh sign-in.

## 2026-12-30 — Account directory invitations

- Added **Invite user** to the directory for administrators with invitation access. They can search pending HR requests, check the recipient and send a setup link.
- Kept sample records separate from live requests and covered permission checks, preview mode, delivery retries and existing invitation recovery.
- Added an access role selector and migration 011. Each new account receives one audited role, and granting a role other than Employee requires role assignment permission.

## 2026-12-31 - Employee privacy notice and terms

- Added a privacy overview, full notice and separate Terms of Use to sign-in, account setup and Settings. Reading them preserves form entries and leaves account confirmation unchanged.
- Separated public company settings and document revisions from the shared reader.

## 2026-12-31 - Account undo countdown

- Added **Settings → Undo** and a reusable countdown banner. The selected duration follows the account across devices and roles. Migration 012 protects newer edits from stale Undo actions.
- Documented [SOLID development practices](feature-development.md) for future features and roles. Added coverage for custom and overlapping roles, revocation, keyboard and touch use, expiry, failed saves and changes on another device.
