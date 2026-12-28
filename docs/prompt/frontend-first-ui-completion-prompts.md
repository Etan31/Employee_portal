# Nexus frontend completion prompts

**Approved scope · 21 December 2026.** Use the [guide](README.md) and [roadmap index](../execution-roadmap.md#flow-inventory) to select one unit. P0 ends with documentation. The following instructions apply to future implementation sessions.

[Phase prompts](#phase-prompts) · [Checks](#completion-checks) · [Foundation](#shared-foundation) · [Employee](#employee) · [Manager](#manager) · [HR](#hr-administrator) · [Support](#support-agent) · [System Admin](#system-administrator)

## Shared instructions

Include these rules and the completion checks with every card.

- Read [PRODUCT.md](../../PRODUCT.md), [DESIGN.md](../../DESIGN.md), the [interaction contract](../frontend-role-ui-spec.md#interaction-contract) and selected card. The [control inventory](../ui-control-inventory.md) is a historical reference and may be outdated. Inspect `client/src/App.jsx`, `client/src/data/nav.js`, `client/src/utils/access.js`, applicable CSS and the files named in the card. Card file paths start at `client/src/`.
- F01–F03 are implemented preservation checks. Keep real sign-in, invitation acceptance, sign-out, session refresh, RBAC, return destinations, permission-filtered navigation and recovery. Never replace the current authorization boundary, weaken tests, change grants or use mock access.
- For every redesigned business screen, preserve the old implementation in source and disconnect it from the rendered path, including mount effects, providers, focus and keyboard handlers. Use [static domain modules](../frontend-role-ui-spec.md#shared-fictional-content) and a subtle **Sample data** label. No JSON fetch, business reads, writes, storage, search, filtering, sorting, paging, validation, uploads, simulated outcomes or business logic.
- Allow permitted routes and temporary visual state only. Open fixed dialogs, details, forms and confirmations. Disable final commands and block implicit submission. Use read-only fields, disabled choices and adjacent guidance. Keep actual permission checks even for preview buttons. Separate true role access from illustrative role labels.
- Use Lucide icons and Chart.js through the existing React integration. Preserve the Nexus name, logo and primary colors. Build all applicable main, detail, form, confirmation, populated, empty, skeleton, error and unavailable variants. Access denial uses the existing guards. No new routes, artificial delays, persona controls or product switches for preview states.
- Keep the requested unit isolated. Preserve unrelated edits, underlying code, SQL, server, test files and `docs/notes/`. Use pnpm at the root. Do not deploy, commit, clean up legacy code or start the next unit automatically.
- Record significant changes only in [activity-log.md](../activity-log.md): a dated heading and 1–3 short bullets covering what changed, how it was fixed, and why it mattered. Keep material blockers; omit routine test reports, command lists, repeated details and filler. Skip no-change prompts. Put detailed evidence in the final response; create separate review, audit or completion Markdown files only when explicitly requested.
- Treat [ui-control-inventory.md](../ui-control-inventory.md) as a historical planning reference. Do not update it unless the user explicitly requests it. Verify actual behavior and permissions in the current source. Correct other reference documents only when the task makes their content inaccurate.

### Scalability & Future-Proofing

Apply the **SOLID principles** to new and redesigned frontend code so features can grow without requiring changes across unrelated pages.

- **Single Responsibility.** Keep page components focused on rendering, shared UI state in feature hooks, menu definitions in the navigation registry, and API calls and response mapping in adapters.
- **Open/Closed.** Add navigation entries and UI variants through the existing registry, configuration, and component composition. Keep shared components free of page-specific branches.
- **Liskov Substitution.** Make interchangeable component and adapter implementations honor the same contracts for inputs, outputs, and behavior, including accessibility and permission checks where applicable.
- **Interface Segregation.** Give components and hooks only the props and capabilities they need. Pass specific values and callbacks to shared UI instead of entire provider objects.
- **Dependency Inversion.** Keep service details behind adapter contracts. Let feature hooks depend on those contracts, and pass prepared data and callbacks into reusable UI.

- Use permission and capability maps with the existing `canAccess` helper to drive navigation and action visibility for Employee, Manager, HR Administrator, Support Agent, and System Admin. Keep role labels for display.
- Design tables, drawers, and forms for paged data and explicit empty, loading, and error states. Use safe fallbacks for null or missing optional fields and tolerate new fields. Use static fixtures and inactive pagination controls during the visual phase.
- Scope styles with explicit page or component class names and CSS variables. Follow existing folder and file naming conventions and preserve authentication, RLS, and API contracts.

## Phase prompts

These are independent tasks around the page cards. Follow [P0–P12 in order](../execution-roadmap.md#execution-order). P2 uses E01. P5 uses E02–E12. P6–P9 each begin with the corresponding 00 dashboard. The phase number, not the order of headings below, determines when to work.

### P1 Audit the current checkout

Trace the 40 hashes and two special entries from registration to dispatch, guard and initial effects. Map all five role homes, visible links, service imports, browser storage, timers and mutable provider consumers. Recheck [the historical baseline](../p1-protection-baseline.md) against current code. Compare installed icons, charts and both CSS token sources. Record the baseline commands below, known failures, and old browser assertions that require operations the redesign disconnects. Deliver a route-by-route gap list and a safe point to separate each live business view. Do not implement the redesign during this audit.

### P2 Establish the visual reference

Use [E01](#e01-employee-dashboard) in the existing shell. Check the root manifest before adding `lucide-react` with pnpm for the first redesigned icons. Reuse `chart.js` and `react-chartjs-2`. Keep the initial composition local until it has been checked at desktop, tablet and mobile widths. Record the hierarchy, reusable pieces and screenshots for P3. Do not rebuild the shell here.

### P3 Extract shared components

Work from the reviewed P2 reference. Inspect `styles/theme.css`, `styles/global.css`, the root generated token CSS, `components/SharedUI.jsx`, `components/Icon/Icon.jsx` and `hooks/useModalDialog.js`. Reconcile the token layers and extract the following groups. Each row can be requested independently within P3.

| Group | Implementation prompt | Evidence |
|---|---|---|
| Foundations | Map the Nexus palette to semantic and component variables. Establish typography, spacing, shape, focus, muted and reduced-motion states. Keep Lucide separate from the Nexus logo | Side-by-side E01 comparison, token sources and contrast findings |
| Data displays | Extract section headers, metric rows, statuses, tables, labeled phone rows and a responsive Chart.js wrapper with text equivalents | Long labels, missing measurements, empty rows and chart resizing |
| Controls | Standardize preview openers, disabled actions, fixed fields, tabs, search and dropdown visuals. Keep genuine navigation distinguishable | Keyboard focus, no change on option inspection and no submit via Enter |
| Overlays and feedback | Reuse accessible dialog behavior for detail, form, confirmation and drawer variants. Provide stable empty, skeleton, unavailable and error layouts | Short-window scrolling, Escape, focus return and no artificial fetch |

Document the resulting tokens and component usage in DESIGN.md. Keep original service-backed consumers intact. Confirm the reference dashboard still renders correctly after extraction.

### P4 Restyle the shared shell

Read [F03](#f03-workspace-home-and-navigation) as a preservation check. Restyle `DashboardLayout` around its existing selectors and permission filters. Group links by task, show the active group, maintain profile and Settings gates, and give the mobile drawer and desktop collapse equivalent destinations. Check narrow and short viewports, account changes, direct entry, session recovery, 403 and 404. Then use [F04](#f04-search-pages-and-people) and [F05](#f05-notifications) as separate visual cards. Keep workspace tools reachable throughout migration. Inventory the remaining `AppDataProvider` consumers before disconnecting shared business initialization.

### P10 Complete secondary interfaces

Compare every planned card against the [state matrix](../frontend-role-ui-spec.md#state-and-review-matrix). Fill missing details, forms, confirmation dialogs, empty or no-results examples, loading and error layouts and inactive controls. Mark inapplicable states with a reason. Check the existing access and error pages, including `pages/ErrorPage/ErrorPage.jsx` and `components/ErrorBoundary/ErrorBoundary.jsx`. Preserve real access recovery. Use isolated render examples for exceptional visual states. Verify no registered page ends in PageStub and no redesigned page still initializes the legacy business provider.

### P11 Review responsiveness and accessibility

Inspect all roles at representative desktop, tablet and mobile widths, between breakpoints, at 200% zoom and in a 400 px-high window. Review nested focus, Escape, return focus, heading levels, landmarks, keyboard-only paths, target size, touch scrolling, text contrast, reduced motion, table overflow and chart equivalents. Compare shared examples, role boundaries, icons and disabled actions side by side. Fix in-scope presentation defects at the shared source and recheck every affected consumer.

### P12 Reconcile coverage

Compare the final route registry with the [index](../execution-roadmap.md#flow-inventory). Record 40 entries, the two special screens, five home compositions, F04/F05, all 50 cards and the shared checks. Recheck business service isolation after login, focus, route changes and logout. Verify separate-account coverage and the test baseline. Correct factual discrepancies in the roadmap and design guidance; leave the control inventory unchanged unless explicitly requested. List every failure, missing account or unverified path in the final response. Append only a concise significant-change entry to the activity log and stop; do not create a review report file.

## Completion checks

The twelfth field of every card includes the following checklist. P0 requires documentation checks only.

1. Use the appropriate existing role account. Inspect the permitted entry, a denied direct URL and narrower action grants when available. Verify no unauthorized child or widget is rendered. Record unavailable cases explicitly. Do not change real accounts or consume invitations during review.
2. Inspect the applicable visual states on desktop, tablet and mobile. Check keyboard access, focus return, zoom, touch, short screens, reduced motion, programmatic labels, table and chart alternatives. Compare the stated shared examples.
3. Inspect network activity and storage on entry, focus, open, dismissal and reload. Account for the existing authentication, access and navigation paths separately. No redesigned business control may issue a service call, read preferences, change sample records, open a file picker, persist a draft or claim success. Check keyboard activation as well as clicks.
4. For the P1 baseline, implementation work and final reconciliation, report `pnpm build`, `pnpm test:rbac`, `pnpm test:rbac:browser`, `pnpm test:identity:browser` and relevant existing `pnpm exec node tests/<name>.browser.mjs` results in the final response. Keep routine test reports out of the activity log. Distinguish intercepted browser coverage from authorized-account evidence. Keep failure details if an existing assertion expects a disconnected workflow. Never mark a failed or unexecuted check as passed.
5. Report changed files, viewport and role evidence, isolation findings, security regressions, test conflicts and open items in the final response. Append only a concise significant-change entry to `docs/activity-log.md`; do not create a separate report file. A regression in real authentication, authorization or routing blocks completion. Keep unresolved evidence visible and stop after the selected unit.

## Shared foundation

### F01 Sign in and out

**Implemented · preservation check only**

1. **Objective and user** — Preserve the existing account holder’s sign-in and sign-out path.
2. **Route and RBAC** — `#/login` · Public-only sign-in and authenticated logout.
3. **Files to inspect** — `pages/Login/Login.jsx`, `hooks/auth.hooks.jsx`, `api/auth.api.js`, `components/ProtectedRoute/ProtectedRoute.jsx`, `layouts/DashboardLayout/DashboardLayout.jsx`
4. **Layout** — Retain the sign-in form, assistance and recovery messages.
5. **Components** — Email, password, submit, account menu and logout feedback.
6. **Data** — Existing Supabase session and access context only.
7. **Allowed interactions** — Keep current submit, retry, permitted return and sign-out behavior.
8. **Prohibited behavior** — No alternate login, new recovery flow or fake session.
9. **Desktop, tablet and mobile** — Keep the form centered with reachable actions at narrow widths.
10. **Accessibility** — Preserve field names, error announcements and keyboard submission.
11. **Visual acceptance** — Busy, failure and successful return remain distinguishable.
12. **Verification** — Check permitted and denied return targets and failed logout recovery.

### F02 Accept invitation

**Implemented · preservation check only**

1. **Objective and user** — Preserve account setup for an invited account holder.
2. **Route and RBAC** — `#/accept-invitation` · Existing invited session and acceptance checks.
3. **Files to inspect** — `pages/Workspace/AcceptInvitation.jsx`, `hooks/auth.hooks.jsx`, `api/staff.api.js`
4. **Layout** — Keep verification guidance before the setup form and outcome.
5. **Components** — Session status, password, ownership confirmation and sign-out.
6. **Data** — Only the existing invitation session and acceptance checks.
7. **Allowed interactions** — Preserve password setup, acceptance, retry and session refresh.
8. **Prohibited behavior** — No new invitation flow, sending or bypass of the existing checks.
9. **Desktop, tablet and mobile** — Let the guidance wrap and keep confirmation visible on short screens.
10. **Accessibility** — Retain label associations and announced errors.
11. **Visual acceptance** — Missing session guidance and recoverable errors stay legible.
12. **Verification** — Use existing controlled checks for missing session and acceptance. Never consume a real invitation to review visuals.

### F03 Workspace home and navigation

**Implemented · preservation check only**

1. **Objective and user** — Preserve how every authorized user reaches a permitted workspace.
2. **Route and RBAC** — `#/dashboard` · Any of `dashboard.read`, `admin.workspace`, `hr.workspace`, `manager.workspace`, `support.workspace`.
3. **Files to inspect** — `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `layouts/DashboardLayout/DashboardLayout.jsx`, `hooks/workspace.hooks.js`, `data/nav.js`, `components/ProtectedRoute/ProtectedRoute.jsx`
4. **Layout** — Keep the shared home, selected workspace, breadcrumb and permitted tools.
5. **Components** — Workspace chooser, sidebar, profile menu, drawer and access recovery.
6. **Data** — Existing session, real grants and navigation keys only.
7. **Allowed interactions** — Keep workspace changes, authorized links, drawer, logout and recovery working.
8. **Prohibited behavior** — No new workspace hashes, role-name access rules or persona controls.
9. **Desktop, tablet and mobile** — Retain desktop collapse, tablet drawer and mobile dismissal.
10. **Accessibility** — Check the skip link, current page, Escape and focus after navigation.
11. **Visual acceptance** — Current route and workspace agree even after direct entry.
12. **Verification** — Check permitted links, denied child before mount, unknown hash, refresh and grant changes.

### F04 Search pages and people

**P4 · planned visual interface**

1. **Objective and user** — Let signed-in users inspect the search layout without running a search.
2. **Route and RBAC** — Header search · Authorized shell and permitted route labels. People examples require `directory.read`.
3. **Files to inspect** — `layouts/DashboardLayout/DashboardLayout.jsx`, `api/staff.api.js`, `data/nav.js`
4. **Layout** — Show the search trigger, then grouped page and people examples with a separate no-results variant.
5. **Components** — Lucide search icon, fixed search field, labeled sections and example rows.
6. **Data** — Prepared route examples subject to actual grants and fictional work contacts.
7. **Allowed interactions** — Open or dismiss the panel and restore focus.
8. **Prohibited behavior** — No editable query, matching, directory request on focus, retry, result activation or functional shortcut.
9. **Desktop, tablet and mobile** — Use an anchored desktop panel, narrower tablet panel and full-width mobile sheet.
10. **Accessibility** — Use a named disclosure, no misleading live combobox announcements, and Escape dismissal.
11. **Visual acceptance** — Denied pages and the entire people group without its grant are absent.
12. **Verification** — Focus, open, press Enter and dismiss. Confirm no request, filtering or navigation.

### F05 Notifications

**P4 · planned visual interface**

1. **Objective and user** — Let a permitted user inspect example notifications.
2. **Route and RBAC** — Header bell · `notification.read`. Settings link also requires `preferences.self`.
3. **Files to inspect** — `layouts/DashboardLayout/DashboardLayout.jsx`, `hooks/appData.hooks.jsx`, `data/notifications.js`
4. **Layout** — Place a fixed badge above a dated panel with unread examples and an empty variant.
5. **Components** — Bell, count, row labels, disabled mark-all control and gated Settings link.
6. **Data** — Shared fictional messages, fixed timestamps, read styles and a matching badge.
7. **Allowed interactions** — Open or close the panel and follow the permitted Settings route.
8. **Prohibited behavior** — No provider mutation, fetch, read tracking, count updates, delivery or polling.
9. **Desktop, tablet and mobile** — Anchor on desktop, constrain height on tablet and use a scrollable phone sheet.
10. **Accessibility** — Name the bell and express unread status in text. Restore focus on dismissal.
11. **Visual acceptance** — The badge and unread examples agree, with Sample data visible inside the panel.
12. **Verification** — Check both independent grants. Reopen and reload to verify identical counts.

## Employee

### E01 Employee dashboard

**P2 · planned visual interface**

1. **Objective and user** — Give employees an immediate view of attendance, leave, tasks and requests. Establish the P2 redesign reference.
2. **Route and RBAC** — `#/dashboard` and `#/my-dashboard` · `dashboard.read` for the employee view.
3. **Files to inspect** — `pages/Dashboard/Dashboard.jsx`, `pages/Workspace/DashboardHome.jsx`, `hooks/useClock.js`, `hooks/appData.hooks.jsx`, `data/requests.js`
4. **Layout** — Lead with shift and weekly hours, then leave by type, assigned deadlines and pending requests.
5. **Components** — Shift summary, Chart.js hours comparison, balance rows, task list and request statuses.
6. **Data** — One dated example period shared with E05–E07 and E09. Gate each module by its page grant.
7. **Allowed interactions** — Follow permitted shortcuts, open prepared details and reveal chart tooltips.
8. **Prohibited behavior** — No clock effects, punches, request search, tile saving or business provider callbacks.
9. **Desktop, tablet and mobile** — Pair shift and balances on desktop, wrap at tablet widths and put shift first in a single mobile column.
10. **Accessibility** — Give the hours plot a text summary and use explicit status and date labels.
11. **Visual acceptance** — All four priorities are easy to locate and narrower grants leave no empty gaps.
12. **Verification** — Compare both employee entries at three widths. Retain reference captures for P3 and recheck against P5.

### E02 My profile

**P5 · planned visual interface**

1. **Objective and user** — Help an employee locate identity and employment sections.
2. **Route and RBAC** — `#/profile` · `profile.self`.
3. **Files to inspect** — `pages/Profile/Profile.jsx`, `api/staff.api.js`, `hooks/auth.hooks.jsx`
4. **Layout** — Separate signed-in identity from an explicitly fictional work profile and HR guidance.
5. **Components** — Identity header, labeled details, contact preview and read-only edit dialog.
6. **Data** — Shared fictional title, department, manager and start date. Use the shell identity only for account context.
7. **Allowed interactions** — Open and close the prepared profile or edit view.
8. **Prohibited behavior** — No staff lookup, private-record access, uploads, editing or profile update.
9. **Desktop, tablet and mobile** — Use paired sections, then one column with wrapping emails on mobile.
10. **Accessibility** — Use term and value pairs and return focus after the dialog closes.
11. **Visual acceptance** — A missing manager is labeled and the fictional work details are visually separate from the account.
12. **Verification** — Confirm no my_staff_record call and no profile write on open or close.

### E03 Employee directory

**P5 · planned visual interface**

1. **Objective and user** — Let an employee scan a work directory and inspect a sample contact.
2. **Route and RBAC** — `#/employees` · `directory.read`.
3. **Files to inspect** — `pages/Employees/Employees.jsx`, `api/staff.api.js`, `hooks/useModalDialog.js`
4. **Layout** — Place a visual search and department bar over the roster, followed by a selected work detail.
5. **Components** — Directory rows, initials, job labels, empty example and contact dialog.
6. **Data** — Work names, titles, example-domain work emails, departments and managers shared with E04.
7. **Allowed interactions** — Open department options and static contact details, then dismiss.
8. **Prohibited behavior** — No directory lookup, email activation, search, filtering or private fields.
9. **Desktop, tablet and mobile** — Move role and department below each name on small screens. Scroll short dialogs internally.
10. **Accessibility** — Provide a named detail button, focus containment and an accessible close action.
11. **Visual acceptance** — Each row opens the corresponding work details with no personal contacts.
12. **Verification** — Check a long name, a 400 px-high dialog and absence of directory traffic.

### E04 Organization

**P5 · planned visual interface**

1. **Objective and user** — Show employees the reporting structure and an accessible alternative view.
2. **Route and RBAC** — `#/org-view` · `org.read`. Retain `directory.read` for people details.
3. **Files to inspect** — `pages/Organization/Organization.jsx`, `components/OrgChartView/OrgChartView.jsx`, `utils/staff-tree.js`
4. **Layout** — Place chart and list views under a structure summary, with a work detail panel.
5. **Components** — Branch controls, hierarchy connectors, list alternative and missing-manager notice.
6. **Data** — Fixed reporting links from E03 and departments from A03.
7. **Allowed interactions** — Switch layout tabs, expand branches and open permitted details.
8. **Prohibited behavior** — No directory read, graph changes, search, print or export.
9. **Desktop, tablet and mobile** — Keep broad diagrams within their region and prioritize an indented mobile list.
10. **Accessibility** — Use disclosure buttons, nested lists and plain reporting labels.
11. **Visual acceptance** — Branches remain understandable without connectors. Missing relationships stay visible.
12. **Verification** — Check an account lacking directory access cannot see people details and no work-contact request runs.

### E05 Attendance history

**P5 · planned visual interface**

1. **Objective and user** — Show employees their sample attendance pattern and individual shifts.
2. **Route and RBAC** — `#/time-management` · `time.self`.
3. **Files to inspect** — `pages/TimeManagement/TimeManagement.jsx`, `hooks/useClock.js`, `data/timeManagement.js`
4. **Layout** — Place shift summary and hours trend before dated in/out history.
5. **Components** — Attendance tab, disabled clock actions, Chart.js comparison, history and day detail.
6. **Data** — Shared schedule, worked hours, late minutes, missing punches and period labels.
7. **Allowed interactions** — Switch prepared week/month views, open a day detail and reveal tooltips.
8. **Prohibited behavior** — No running clock, clock-in/out, computed pay or automatic time updates.
9. **Desktop, tablet and mobile** — Use a wide trend above a table, then a compact plot and stacked date rows.
10. **Accessibility** — Include a text equivalent and distinguish missing punches from zero hours.
11. **Visual acceptance** — The example shift and total match E01. A missing punch stays missing.
12. **Verification** — Inspect both periods and a partial day. Confirm no timer or row mutation.

### E06 Attendance corrections

**P5 · planned visual interface**

1. **Objective and user** — Let employees compare a recorded punch with a correction request.
2. **Route and RBAC** — `#/time-management` · `time.self`.
3. **Files to inspect** — `pages/TimeManagement/TimeManagement.jsx`, `data/timeManagement.js`, `hooks/useModalDialog.js`
4. **Layout** — Show a correction history next to the affected day and a request panel.
5. **Components** — Status list, original and proposed times, reason field and disabled submit.
6. **Data** — Correction IDs linked to attendance examples in E05.
7. **Allowed interactions** — Switch to Corrections, open history detail or the fixed request form, then cancel.
8. **Prohibited behavior** — No input, validation, correction creation or rewriting of punches.
9. **Desktop, tablet and mobile** — Compare times side by side on desktop and with stacked labels on narrow screens.
10. **Accessibility** — Label original and proposed times distinctly and announce the dialog title.
11. **Visual acceptance** — An example error fits beneath its field and the original time remains readable.
12. **Verification** — Open and dismiss a pending example. Verify both the history and E05 remain unchanged.

### E07 Leave balances and requests

**P5 · planned visual interface**

1. **Objective and user** — Help employees compare leave balances and request states.
2. **Route and RBAC** — `#/time-management` · `time.self`.
3. **Files to inspect** — `pages/TimeManagement/TimeManagement.jsx`, `hooks/appData.hooks.jsx`, `data/timeManagement.js`
4. **Layout** — Group balances by leave type above pending requests, history and holidays.
5. **Components** — Balance summary, request detail, date and type fields, attachment area and confirmation.
6. **Data** — Shared leave hours, request dates, statuses and holidays from the same period as E01 and E08.
7. **Allowed interactions** — Switch history tabs, open request or cancellation previews and dismiss.
8. **Prohibited behavior** — No recipient lookup, calculation, input, attachment selection, submission or withdrawal.
9. **Desktop, tablet and mobile** — Condense the balance grid to labeled rows and use a single-column request sheet.
10. **Accessibility** — Name units in hours, label statuses and explain disabled actions beside the form.
11. **Visual acceptance** — Pending and historical items are distinct and balances show their period.
12. **Verification** — Compare pending items with E01 and holiday dates with E08 and H07. Check Enter cannot submit.

### E08 Calendar

**P5 · planned visual interface**

1. **Objective and user** — Give employees a clear view of a sample month and upcoming events.
2. **Route and RBAC** — `#/calendar` · `calendar.read`.
3. **Files to inspect** — `pages/Calendar/Calendar.jsx`, `data/calendarEvents.js`
4. **Layout** — Use a period heading, event legend, calendar grid and upcoming agenda.
5. **Components** — Month and agenda tabs, event badges, date detail and visual controls.
6. **Data** — Shared holidays and example events. Own leave examples also require `time.self`.
7. **Allowed interactions** — Switch prepared layouts, inspect the legend and open event details.
8. **Prohibited behavior** — No live date logic, month paging, filters, team disclosure or event changes.
9. **Desktop, tablet and mobile** — Keep grid and agenda adjacent on desktop and present a dated agenda first on phones.
10. **Accessibility** — Provide complete dates, category text and an agenda alternative.
11. **Visual acceptance** — An event with a long title remains readable and matches its agenda entry.
12. **Verification** — Compare shared dates with E07. Check the view without the additional leave grant.

### E09 Task Box

**P5 · planned visual interface**

1. **Objective and user** — Separate work assigned to an employee from tasks they raised.
2. **Route and RBAC** — `#/task-box` · `task.self`.
3. **Files to inspect** — `pages/TaskBox/TaskBox.jsx`, `data/tasks.js`, `data/people.js`, `hooks/appData.hooks.jsx`
4. **Layout** — Place assigned and raised tabs above due dates and detail, with a separate creation preview.
5. **Components** — Priority badges, task rows, assignee display, labels, attachment names and creation dialog.
6. **Data** — Shared task IDs, title, description, owner, creator, priority and due date.
7. **Allowed interactions** — Switch prepared tabs and open a task or creation preview.
8. **Prohibited behavior** — No addTask, assignment, state change, filtering or file action.
9. **Desktop, tablet and mobile** — Use a list and detail pane, then stacked priority and deadline rows with a mobile sheet.
10. **Accessibility** — Expose priority and status as text and name row triggers by task.
11. **Visual acceptance** — Critical priority is distinct from ticket urgency and overdue examples show dates.
12. **Verification** — Compare a shared task with E01 and M05. Dismiss creation without adding a row.

### E10 Helpdesk

**P5 · planned visual interface**

1. **Objective and user** — Let employees inspect their support requests and the help interface.
2. **Route and RBAC** — `#/helpdesk` · `ticket.self`.
3. **Files to inspect** — `pages/Helpdesk/Helpdesk.jsx`, `data/helpdesk.js`
4. **Layout** — Pair the ticket list and public thread with FAQs and a new-ticket preview.
5. **Components** — Ticket header, category, priority, description, message history, reply form and FAQ disclosure.
6. **Data** — Fixed requester-facing messages shared with S01 and S02, plus fictional FAQs.
7. **Allowed interactions** — Open ticket, reply and new-ticket panels and expand FAQs.
8. **Prohibited behavior** — No ticket creation, subject checks, replies, upload, assignment or internal notes.
9. **Desktop, tablet and mobile** — Stack thread below summary on tablet and use a dedicated phone sheet for the form.
10. **Accessibility** — Name FAQ buttons, expose expansion and label speakers and message dates.
11. **Visual acceptance** — The original description and public messages stay visible and wrap cleanly.
12. **Verification** — Compare the shared ticket with Support. Verify no private note or new message appears.

### E11 HR policies

**P5 · planned visual interface**

1. **Objective and user** — Let employees inspect published policies and acknowledgment examples.
2. **Route and RBAC** — `#/hr-policies` · `policy.read`.
3. **Files to inspect** — `pages/HRPolicies/HRPolicies.jsx`, `data/policies.js`
4. **Layout** — Place category and search examples above policy rows and a readable article detail.
5. **Components** — Policy title, owner, version, effective date, acknowledgment status and confirmation.
6. **Data** — Published fictional versions shared with H08 and fixed acknowledgment labels.
7. **Allowed interactions** — Open an article or confirmation and inspect category choices.
8. **Prohibited behavior** — No text search, filtering, downloading, acknowledgment write or unpublished items.
9. **Desktop, tablet and mobile** — Move metadata under the title and keep paragraphs readable on phones.
10. **Accessibility** — Use a heading hierarchy for long articles and text for the acknowledgment state.
11. **Visual acceptance** — Effective version and pending status are visible without color cues.
12. **Verification** — Match versions to H08 and confirm the status cannot change.

### E12 Settings

**P5 · planned visual interface**

1. **Objective and user** — Show employees the full preference interface without applying any settings.
2. **Route and RBAC** — `#/settings` · `preferences.self`.
3. **Files to inspect** — `pages/Settings/Settings.jsx`, `data/settings.js`
4. **Layout** — Separate notification preferences, channels and date/time presentation with an example output.
5. **Components** — Section tabs, switch matrix, date format and time zone menus, disabled Save.
6. **Data** — Fixed settings examples and channel labels from a static module.
7. **Allowed interactions** — Switch sections and open or dismiss option lists without changing selections.
8. **Prohibited behavior** — No preference initialization from storage, toggle changes, saving, delivery or success notice.
9. **Desktop, tablet and mobile** — Use a desktop channel matrix, labeled tablet rows and grouped phone sections.
10. **Accessibility** — Name each switch by event and channel. Make the inactive state explicit.
11. **Visual acceptance** — Format examples stay fixed and channel names never disappear at narrow widths.
12. **Verification** — Visit through the account menu and eligible bell link. Check preference storage is untouched on mount and exit.

## Manager

### M00 Manager dashboard

**P6 · planned visual interface**

1. **Objective and user** — Help managers spot team coverage gaps, pending decisions and workload.
2. **Route and RBAC** — `#/dashboard` · `manager.workspace` for this workspace. Gate each widget by its target page.
3. **Files to inspect** — `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `pages/Manager/ManagerPages.jsx`
4. **Layout** — Lead with attendance and coverage, then approval backlog, workload and recent trends.
5. **Components** — Team summary, approval list, workload bars, Chart.js trend and permitted tool links.
6. **Data** — Shared team, manager-routed leave, exceptions and tasks, each gated by its target.
7. **Allowed interactions** — Open static summaries, use tool links and inspect chart values.
8. **Prohibited behavior** — No team fetch, automatic decisions, reassignment or fallback cases.
9. **Desktop, tablet and mobile** — Keep coverage and approvals adjacent on large screens and approvals close to the top on mobile.
10. **Accessibility** — Provide text equivalents for trends and descriptive links to team tools.
11. **Visual acceptance** — A narrower set of grants produces a usable rearranged home.
12. **Verification** — Check selection at the same home URL and compare visible summaries with M01–M06.

### M01 Team overview

**P6 · planned visual interface**

1. **Objective and user** — Show a manager the status of direct reports.
2. **Route and RBAC** — `#/team` · `manager.workspace` + `team.read`.
3. **Files to inspect** — `pages/Manager/ManagerPages.jsx`, `pages/Manager/DemoTeamOverview.jsx`
4. **Layout** — Place daily attendance totals above a roster with a selected member detail.
5. **Components** — Status summary, search layout, team list, work details and empty roster.
6. **Data** — Fixed direct-report work labels, shift status and assigned task summaries where permitted.
7. **Allowed interactions** — Open a member detail or dropdown and dismiss.
8. **Prohibited behavior** — No search, employee changes, transfer, directory request or wider roster.
9. **Desktop, tablet and mobile** — Place name first, stack title and attendance on phones and move details into a sheet.
10. **Accessibility** — Give every member action a unique name and attendance text.
11. **Visual acceptance** — A long name and an unassigned work field remain readable.
12. **Verification** — Compare direct reports with M00 and M02. Ensure no HR record or edit action appears.

### M02 Team calendar

**P6 · planned visual interface**

1. **Objective and user** — Show a manager approved absences and holiday coverage.
2. **Route and RBAC** — `#/team-calendar` · `manager.workspace` + `team.read`.
3. **Files to inspect** — `pages/Manager/ManagerPages.jsx`, `data/calendarEvents.js`
4. **Layout** — Place a time span and legend above a team calendar and an agenda.
5. **Components** — Calendar lanes, person dropdown, absence details and empty interval.
6. **Data** — Fictional direct reports, approved leave ranges and shared holidays.
7. **Allowed interactions** — Inspect the dropdown, alternate prepared views and open an absence.
8. **Prohibited behavior** — No person filtering, date calculations, leave edits or disclosure of reasons.
9. **Desktop, tablet and mobile** — Use aligned lanes on desktop and grouped day entries on smaller screens.
10. **Accessibility** — Provide full date ranges and text categories outside the grid.
11. **Visual acceptance** — Overlapping absences and holidays remain distinguishable.
12. **Verification** — Compare approved ranges with M03 and holidays with H07. Confirm pending cases are absent.

### M03 Leave review

**P6 · planned visual interface**

1. **Objective and user** — Let a manager inspect ordinary leave decisions.
2. **Route and RBAC** — `#/leave-approvals` · `manager.workspace` + `leave.approve`.
3. **Files to inspect** — `pages/Manager/ManagerPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Separate pending and past decisions above a detail with dates and hours.
5. **Components** — Review table, request panel, fixed reason and approval or rejection confirmations.
6. **Data** — Only manager-routed examples with status, type, dates and hours.
7. **Allowed interactions** — Switch tabs, open review and inspect either confirmation.
8. **Prohibited behavior** — No decisions, status changes, messages, balance adjustments or fallback requests.
9. **Desktop, tablet and mobile** — Use parallel list and detail on desktop and a single scrollable review on mobile.
10. **Accessibility** — Expose decisions with clear verbs and restore focus to the selected row.
11. **Visual acceptance** — Pending items and completed decisions have distinct labels.
12. **Verification** — Dismiss both confirmations and compare the same request with M00. Check no A08 overlap.

### M04 Attendance exceptions

**P6 · planned visual interface**

1. **Objective and user** — Help a manager distinguish attendance exceptions from correction requests.
2. **Route and RBAC** — `#/attendance-exceptions` · `manager.workspace` + `attendance.review`.
3. **Files to inspect** — `pages/Manager/ManagerPages.jsx`, `pages/TimeManagement/TimeManagement.jsx`
4. **Layout** — Put flagged days and proposed punch changes in separate sections with a shared date context.
5. **Components** — Exception list, before/after comparison and correction decision preview.
6. **Data** — Dated team punches, exception descriptions and optional related correction IDs.
7. **Allowed interactions** — Inspect a flagged day and open a linked correction review.
8. **Prohibited behavior** — No automatic resolution, corrected punch, rejection or decision on a bare exception.
9. **Desktop, tablet and mobile** — Stack original and proposed values on phone while preserving their labels.
10. **Accessibility** — Label missing times and explain the difference between the two statuses.
11. **Visual acceptance** — A flagged day without a correction has no decision form.
12. **Verification** — Compare linked and unlinked examples and verify closing the review changes neither.

### M05 Team tasks

**P6 · planned visual interface**

1. **Objective and user** — Show managers workload and the assignment interface.
2. **Route and RBAC** — `#/team-tasks` · `manager.workspace` + `task.assign_team`.
3. **Files to inspect** — `pages/Manager/ManagerPages.jsx`, `data/tasks.js`
4. **Layout** — Lead with workload per person, then task details and proposed ownership.
5. **Components** — Chart.js workload bars, assignee options, task list and reassignment form.
6. **Data** — Shared team task examples with current owner, priority, due date and status.
7. **Allowed interactions** — Open a task, inspect the assignee menu and dismiss the form.
8. **Prohibited behavior** — No assignee filtering, ownership change, new task or ticket operation.
9. **Desktop, tablet and mobile** — Move from chart and table to compact bars and labeled task rows.
10. **Accessibility** — Provide a workload table and distinguish recorded owner from proposed owner.
11. **Visual acceptance** — The existing owner remains apparent inside the assignment preview.
12. **Verification** — Match a task with E09 and verify M00 workload stays fixed.

### M06 Team reports

**P6 · planned visual interface**

1. **Objective and user** — Help managers compare attendance, leave hours and task completion.
2. **Route and RBAC** — `#/team-reports` · `manager.workspace` + `team.report.read`.
3. **Files to inspect** — `pages/Manager/ManagerPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Place the period and summary before a trend and breakdown by measure.
5. **Components** — Range menu, Chart.js comparison, supporting table and inactive export.
6. **Data** — Prepared metrics with period, units, coverage and known denominators.
7. **Allowed interactions** — Inspect range choices, prepared measure tabs and tooltips.
8. **Prohibited behavior** — No range effect, aggregation service, report generation or download.
9. **Desktop, tablet and mobile** — Stack comparisons and keep the period visible above each chart on phones.
10. **Accessibility** — Use a named series and accessible numeric alternative for each plot.
11. **Visual acceptance** — Unavailable periods are distinguished from zero and percentages have context.
12. **Verification** — Cross-check the period and team scope with M00, M02 and M05. Ensure export is inactive.

## HR Administrator

### H00 HR dashboard

**P7 · planned visual interface**

1. **Objective and user** — Give HR administrators an overview of people, onboarding and attendance.
2. **Route and RBAC** — `#/dashboard` · `hr.workspace` for this workspace. Gate each widget by its target page.
3. **Files to inspect** — `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `pages/HR/HRPages.jsx`
4. **Layout** — Prioritize department headcount and lifecycle stages, then attendance, leave and HR requests.
5. **Components** — Department chart, stage summary, exception rows, leave distribution and tool links.
6. **Data** — Fictional employment totals, lifecycle counts and request examples gated by their own routes.
7. **Allowed interactions** — Open permitted tools and inspect chart labels and details.
8. **Prohibited behavior** — No roster read, onboarding action, access change or personnel lookup.
9. **Desktop, tablet and mobile** — Pair department and stage views on desktop and move to labeled groups on mobile.
10. **Accessibility** — Give each series a plain-language value and each link a clear destination.
11. **Visual acceptance** — Headcount and onboarding stages have explicit scopes and periods.
12. **Verification** — Compare H01, H03, H04, H09 and H10 with the visible summaries and check partial grants.

### H01 HR people directory

**P7 · planned visual interface**

1. **Objective and user** — Help HR administrators scan the fictional workforce.
2. **Route and RBAC** — `#/people-administration` · `hr.workspace` + `employee.read_private`. Employment edit preview also requires `employee.update_employment`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `pages/HR/EmployeeRecords.jsx`
4. **Layout** — Place staffing totals above department and status controls and a roster.
5. **Components** — Department summary, employment status, work detail and gated edit preview.
6. **Data** — Shared fictional employment summaries used by H02 and H10.
7. **Allowed interactions** — Open work details and supported menus or the permitted edit form.
8. **Prohibited behavior** — No staff lookup, filtering, employment update or real record prefill.
9. **Desktop, tablet and mobile** — Use a desktop table, fewer tablet columns and a labeled phone roster.
10. **Accessibility** — Name detail controls by person and include status text.
11. **Visual acceptance** — Selected work fields match the record view. No edit opener without its extra grant.
12. **Verification** — Compare H02 and check edit visibility separately from page access.

### H02 Employee Records

**P7 · planned visual interface**

1. **Objective and user** — Give HR administrators a complete work-record view without exposing private data.
2. **Route and RBAC** — `#/employee-records` · `hr.workspace` + `employee.read_private`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `pages/HR/EmployeeRecords.jsx`
4. **Layout** — Pair a person index with a work summary, employment sections and missing-value examples.
5. **Components** — Person list, work identity card, reporting line, department and employment status.
6. **Data** — The same fictional IDs, names, titles, managers and statuses as H01.
7. **Allowed interactions** — Open the prepared summary for a person and expand work sections.
8. **Prohibited behavior** — No persona dependency, private contact details, document access, upload or staff request.
9. **Desktop, tablet and mobile** — Move from a split view to an index with a full-width record sheet.
10. **Accessibility** — Identify the selected person and label missing information explicitly.
11. **Visual acceptance** — The normal authorized account sees a finished work summary instead of an unavailable message.
12. **Verification** — Compare two example records with H01 and verify no simulation store or private data is consulted.

### H03 HR attendance

**P7 · planned visual interface**

1. **Objective and user** — Let HR administrators inspect a sample attendance day.
2. **Route and RBAC** — `#/attendance-administration` · `hr.workspace` + `attendance.read_hr`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `pages/TimeManagement/TimeManagement.jsx`
4. **Layout** — Show daily coverage and exceptions above the attendance roster.
5. **Components** — Date and employee option panels, attendance table and punch detail.
6. **Data** — Business date, scheduled times, actual times, hours and exceptions for H01 work labels.
7. **Allowed interactions** — Open prepared details and inspect available choices.
8. **Prohibited behavior** — No filtering, punch correction, clock or schedule change.
9. **Desktop, tablet and mobile** — Keep exceptions visible on tablets and group times per person on phones.
10. **Accessibility** — Use full time labels and textual missing-punch indicators.
11. **Visual acceptance** — A missing punch is visibly different from zero worked hours.
12. **Verification** — Compare the summary with H00 and a sample shift with E05.

### H04 Employee lifecycle

**P7 · planned visual interface**

1. **Objective and user** — Let HR administrators inspect onboarding and offboarding without provisioning.
2. **Route and RBAC** — `#/employee-lifecycle` · `hr.workspace` + `employee.update_employment`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `pages/Workspace/StaffAdministration.jsx`, `api/staff.api.js`
4. **Layout** — Lead with stage counts and a staff list, then work record, department and lifecycle previews.
5. **Components** — Stage tabs, add/edit form, manager and department options, reason and request confirmation.
6. **Data** — Fictional work identifiers, dates, lifecycle stages and prepared eligibility examples.
7. **Allowed interactions** — Open fixed forms and inspect request or exit confirmation before canceling.
8. **Prohibited behavior** — Do not mount StaffAdministration, call staff_administration, create departments, move stages, request access or send email.
9. **Desktop, tablet and mobile** — Use stage columns on desktop, grouped rows on tablet and a scrollable phone form.
10. **Accessibility** — Give every stage a text label, group related fields and restore focus on close.
11. **Visual acceptance** — Provisioning requests look distinct from A01 delivery. Only eligible examples offer a preview.
12. **Verification** — Check initial mount and all dialogs for staff or invitation traffic. Confirm F02 remains independent.

### H05 Leave policies

**P7 · planned visual interface**

1. **Objective and user** — Present HR leave policy rules and their change form.
2. **Route and RBAC** — `#/leave-policies` · `hr.workspace` + `leave.policy.manage`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Put the type catalog beside effective rules and a proposed change.
5. **Components** — Type cards, paid and proof labels, effective date, accrual, cap and disabled Save.
6. **Data** — Shared leave types and a dated rule example in hours with unavailable fields.
7. **Allowed interactions** — Open a policy and inspect a fixed change form.
8. **Prohibited behavior** — No rule edits, accrual computation, attachment handling or approver configuration.
9. **Desktop, tablet and mobile** — Stack the catalog before rule detail and keep units beside values on phones.
10. **Accessibility** — Label every amount and express policy conditions in text.
11. **Visual acceptance** — Recorded and proposed terms remain distinct with missing values labeled.
12. **Verification** — Compare type names with E07 and dismiss without altering balances.

### H06 Leave adjustments

**P7 · planned visual interface**

1. **Objective and user** — Show HR a leave ledger and adjustment confirmation.
2. **Route and RBAC** — `#/leave-adjustments` · `hr.workspace` + `leave.adjust`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Lead with a balance summary, then signed movements and an adjustment panel.
5. **Components** — Person and type menus, ledger, before/after hours, reason and confirmation.
6. **Data** — Matched person, leave type, opening hours and dated debit or credit examples.
7. **Allowed interactions** — Inspect menus and movement details or open a fixed adjustment form.
8. **Prohibited behavior** — No recalculation, validation, insertion or balance update.
9. **Desktop, tablet and mobile** — Use a table at large widths and stacked movement summaries with dates on mobile.
10. **Accessibility** — Give debits and credits text labels as well as signs and color.
11. **Visual acceptance** — A missing opening balance remains unknown and no unrelated balance appears.
12. **Verification** — Compare the same type and person across rows. Check cancel leaves the ledger intact.

### H07 Holiday calendar

**P7 · planned visual interface**

1. **Objective and user** — Give HR a calendar of holidays and an entry preview.
2. **Route and RBAC** — `#/holiday-administration` · `hr.workspace` + `holiday.manage`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `data/calendarEvents.js`
4. **Layout** — Group holidays by month below the featured year and annual overview.
5. **Components** — Year menu, holiday rows, paid flag, date fields and add confirmation.
6. **Data** — Shared named dates and paid status for the same year as E08.
7. **Allowed interactions** — Open year options, holiday details and the fixed add form.
8. **Prohibited behavior** — No year filtering, date selection, rule changes or calendar insertion.
9. **Desktop, tablet and mobile** — Use a desktop month grid and a grouped mobile agenda.
10. **Accessibility** — Read each date in full and state paid status in words.
11. **Visual acceptance** — Holiday names and dates match the employee calendar and leave view.
12. **Verification** — Compare E07, E08 and M02 before and after closing the form.

### H08 Policies and acknowledgments

**P7 · planned visual interface**

1. **Objective and user** — Show HR policy versions, readership summaries and publication previews.
2. **Route and RBAC** — `#/policy-administration` · `hr.workspace` + `policy.publish`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `data/policies.js`
4. **Layout** — Place policy versions above audience and acknowledgment breakdowns.
5. **Components** — Version list, detail panel, count summary, publish and archive confirmations.
6. **Data** — Fictional versions, effective dates, audiences and supplied acknowledgment totals.
7. **Allowed interactions** — Inspect version details and open permitted confirmation layouts.
8. **Prohibited behavior** — No publishing, archival, acknowledgment, audience change or reader lookup.
9. **Desktop, tablet and mobile** — Move wide counts into paired labeled values beneath the title on mobile.
10. **Accessibility** — State both acknowledged and eligible totals in text with clear version headings.
11. **Visual acceptance** — Published examples match E11 and unavailable totals are explicit.
12. **Verification** — Check publication and archive previews cannot alter employee visibility.

### H09 HR requests

**P7 · planned visual interface**

1. **Objective and user** — Give HR staff a complete request inbox and case history.
2. **Route and RBAC** — `#/people-requests` · `hr.workspace` + `hr.request.read`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Replace the planned message with a queue summary, dated case list and detail chronology.
5. **Components** — Category and status controls, requester, case reference, owner label, timeline and empty view.
6. **Data** — Public-safe invented HR requests, categories, dated updates and statuses distinct from support tickets.
7. **Allowed interactions** — Inspect menus, open a case and expand timeline entries.
8. **Prohibited behavior** — No intake, search, case editing, assignment, private notes or response delivery.
9. **Desktop, tablet and mobile** — Use a split queue and case view, then a full-width timeline on mobile.
10. **Accessibility** — Read dates in chronological order and give each detail trigger a case identifier.
11. **Visual acceptance** — Open and closed examples each have a full detail view with no placeholder message.
12. **Verification** — Compare the open count to H00 and verify a read-only grant exposes no write action.

### H10 HR reports

**P7 · planned visual interface**

1. **Objective and user** — Help HR compare workforce and leave indicators.
2. **Route and RBAC** — `#/people-reports` · `hr.workspace` + `hr.report.read`.
3. **Files to inspect** — `pages/HR/HRPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Put headcount by department before leave distribution and turnover coverage.
5. **Components** — Period controls, Chart.js bars and trend, supporting figures and disabled export.
6. **Data** — Prepared headcount, dated leave hours and turnover only with stated coverage.
7. **Allowed interactions** — Inspect chart values, fixed sections and range options.
8. **Prohibited behavior** — No dynamic aggregation, private drill-down, range changes or export.
9. **Desktop, tablet and mobile** — Stack charts at tablet size and align numeric text with departments on mobile.
10. **Accessibility** — Use full department names and a summary of units and unavailable metrics.
11. **Visual acceptance** — No unsupported rate appears as zero. Periods and scope are visible.
12. **Verification** — Compare department totals with H01 and leave summaries with H00 and H06.

## Support Agent

### S00 Support dashboard

**P8 · planned visual interface**

1. **Objective and user** — Help support agents prioritize risk and assigned work.
2. **Route and RBAC** — `#/dashboard` · `support.workspace` for this workspace. Gate each widget by its target page.
3. **Files to inspect** — `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `pages/Support/SupportPages.jsx`
4. **Layout** — Start with queue volume and SLA risk, then assigned work and a resolution trend.
5. **Components** — Queue summary, risk list, assignment rows, Chart.js series and tool links.
6. **Data** — Shared support examples with fixed reporting time, scope and classifications.
7. **Allowed interactions** — Open permitted tool links and view chart tooltips.
8. **Prohibited behavior** — No queue reads, SLA timers, routing changes or automated escalation.
9. **Desktop, tablet and mobile** — Pair risk and workload on desktop and lead with at-risk items on mobile.
10. **Accessibility** — Include status text, named queue links and a numeric chart alternative.
11. **Visual acceptance** — Queue scope is explicit and high-risk items stay distinguishable.
12. **Verification** — Compare S01–S03 and S05 at the same time and verify missing grants remove related widgets.

### S01 Queue inbox

**P8 · planned visual interface**

1. **Objective and user** — Let support agents inspect a queue and claim interface.
2. **Route and RBAC** — `#/queues` · `support.workspace` + `ticket.triage`.
3. **Files to inspect** — `pages/Support/SupportPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Place queue counts and visual search above the ticket list and selected thread.
5. **Components** — Requester, subject, priority, SLA label, assignee, detail and claim dialog.
6. **Data** — Fixed queue tickets with shared IDs, categories, owners and dates.
7. **Allowed interactions** — Open a ticket, menu or assignment preview.
8. **Prohibited behavior** — No querying, triage, assignment, claim or status change.
9. **Desktop, tablet and mobile** — Condense metadata to two lines on tablet and use a labeled phone ticket list.
10. **Accessibility** — Give the detail action its ticket reference and express priority in words.
11. **Visual acceptance** — Assigned and unassigned examples have distinct labels and complete detail.
12. **Verification** — Check a shared ticket against S02. Cancel claim without changing queue totals.

### S02 Assigned tickets

**P8 · planned visual interface**

1. **Objective and user** — Give support agents a view of assigned conversations and response layouts.
2. **Route and RBAC** — `#/assigned-tickets` · `support.workspace` + `ticket.assigned`.
3. **Files to inspect** — `pages/Support/SupportPages.jsx`, `data/helpdesk.js`
4. **Layout** — Pair assigned tickets with a readable thread and separate response panels.
5. **Components** — Ticket metadata, public messages, internal-note preview, reply and status confirmation.
6. **Data** — Assigned examples from S01, shared public messages and a generic note label.
7. **Allowed interactions** — Inspect a thread, switch reply and note panels and open status confirmation.
8. **Prohibited behavior** — No typing, sending, saving notes, uploading or updating status.
9. **Desktop, tablet and mobile** — Stack metadata above the thread and keep reply labels visible inside the phone sheet.
10. **Accessibility** — Announce speaker, time and audience. Distinguish internal content without relying on color.
11. **Visual acceptance** — The requester and internal response areas are clearly separated.
12. **Verification** — Verify E10 has public messages only and no example changes after dismissal.

### S03 SLAs and escalations

**P8 · planned visual interface**

1. **Objective and user** — Show support agents which tickets have an example SLA risk.
2. **Route and RBAC** — `#/escalations` · `support.workspace` + `ticket.escalate`.
3. **Files to inspect** — `pages/Support/SupportPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Lead with dated risk counts above flagged tickets and an escalation timeline.
5. **Components** — Risk labels, queue owner, ticket detail and escalation confirmation.
6. **Data** — Fixed ticket references, classification, owner and as-of time shared with S01.
7. **Allowed interactions** — Inspect risk details and the escalation preview.
8. **Prohibited behavior** — No live timers, parsing display strings, notifying owners or escalating.
9. **Desktop, tablet and mobile** — Stack classification, deadline and owner beneath the subject on mobile.
10. **Accessibility** — Use explicit at-risk, breached and unknown text with full dates.
11. **Visual acceptance** — An unknown classification never appears as met and the example time is clear.
12. **Verification** — Compare the flagged total to S00 and confirm it does not tick or change.

### S04 Knowledge base

**P8 · planned visual interface**

1. **Objective and user** — Let support agents inspect published knowledge and a permitted edit layout.
2. **Route and RBAC** — `#/knowledge-base` · `support.workspace` + `knowledge.read`. Edit preview also requires `knowledge.manage`.
3. **Files to inspect** — `pages/Support/SupportPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Lead with category and search examples, followed by article list and reading pane.
5. **Components** — Category menu, article headings, publication metadata and an editor preview where permitted.
6. **Data** — Public-safe published articles with titles, topics, dates and prepared body text.
7. **Allowed interactions** — Inspect categories, expand article sections and open the gated editor.
8. **Prohibited behavior** — No searching, draft disclosure, editing, saving or publishing.
9. **Desktop, tablet and mobile** — Use a split index and reader on wide screens and a readable single-column article on mobile.
10. **Accessibility** — Provide structured headings and a named return control.
11. **Visual acceptance** — A reader without management permission sees complete articles and no editor.
12. **Verification** — Check both permission states and confirm the article remains unchanged.

### S05 Queue analytics

**P8 · planned visual interface**

1. **Objective and user** — Present queue performance and response trends to support agents.
2. **Route and RBAC** — `#/queue-analytics` · `support.workspace` + `queue.report.read`.
3. **Files to inspect** — `pages/Support/SupportPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Compare ticket volume, backlog, response time and SLA attainment for a stated period.
5. **Components** — Queue and period menus, Chart.js trend, breakdown table and export layout.
6. **Data** — Dated counts and response units with a matching SLA denominator and queue label.
7. **Allowed interactions** — Inspect menus, chart values and explanatory sections.
8. **Prohibited behavior** — No report request, range effect, recalculation, download or HR-only access.
9. **Desktop, tablet and mobile** — Separate trend and queue comparison at tablet widths and use short labeled mobile rows.
10. **Accessibility** — Add readable axis units, denominator text and chart equivalents.
11. **Visual acceptance** — The trend matches the queue scope and missing coverage is explicit.
12. **Verification** — Check S00, S01 and S03 figures and both route grants.

## System Administrator

### A00 System Administrator dashboard

**P9 · planned visual interface**

1. **Objective and user** — Help system administrators survey account access, security and service examples.
2. **Route and RBAC** — `#/dashboard` · `admin.workspace` for this workspace. Gate each widget by its target page.
3. **Files to inspect** — `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `pages/Workspace/RoleAdministration.jsx`, `pages/Admin/AdminPages.jsx`
4. **Layout** — Start with account states and role distribution, then recent audit activity and dated system status.
5. **Components** — Account totals, Chart.js distribution, security list, service summary and tool links.
6. **Data** — Fictional accounts, role labels, audit items and dated sample health shared with the permitted tools.
7. **Allowed interactions** — Inspect chart values, open prepared details or follow permitted links.
8. **Prohibited behavior** — No account read, permission write, audit fetch, monitoring request or implied HR rights.
9. **Desktop, tablet and mobile** — Pair role and account panels on desktop and prioritize access information on phones.
10. **Accessibility** — Use text alternatives for plots and explicit service status and sample labels.
11. **Visual acceptance** — Fictional access and service summaries are separate from the active account.
12. **Verification** — Check A01, A02, A06 and A07 consistency and verify a missing grant omits its widget.

### A01 Invitations and accounts

**P9 · planned visual interface**

1. **Objective and user** — Show authorized administrators account and invitation states.
2. **Route and RBAC** — `#/accounts` · `admin.workspace` + `account.read`. Invite actions require `account.invite` and access changes require `account.deactivate`.
3. **Files to inspect** — `App.jsx`, `pages/Workspace/StaffAdministration.jsx`, `api/staff.api.js`
4. **Layout** — Lead with account states, then invitation history and eligible access actions.
5. **Components** — Account rows, state badges, reason field, invite or resend preview and access confirmations.
6. **Data** — Fictional work identifiers, invitation states, access statuses and fixed eligibility examples.
7. **Allowed interactions** — Open a detail or a separately permitted invitation, suspension, restore or deactivation confirmation.
8. **Prohibited behavior** — Do not mount accounts mode, call staff services, send email or perform transitions.
9. **Desktop, tablet and mobile** — Keep status and action context adjacent, then stack them in a phone confirmation sheet.
10. **Accessibility** — Name the affected example account in each dialog and explain unavailable final actions.
11. **Visual acceptance** — Invitation state and account access are distinct. Ineligible examples expose no action.
12. **Verification** — Check access without each action grant. Confirm no staff read or delivery on mount, open or Enter.

### A02 Roles and permissions

**P9 · planned visual interface**

1. **Objective and user** — Show system administrators the role and permission matrix without altering real RBAC.
2. **Route and RBAC** — `#/roles-permissions` · `admin.workspace` + `role.assign`.
3. **Files to inspect** — `App.jsx`, `pages/Workspace/RoleAdministration.jsx`, `api/auth.api.js`
4. **Layout** — Pair role membership examples with capability descriptions and an assignment preview.
5. **Components** — Account index, role checkboxes, capability matrix, fixed reason and review confirmation.
6. **Data** — Fictional assignments and display-only capability descriptions isolated from the resolver.
7. **Allowed interactions** — Expand permission groups and inspect the assignment layout.
8. **Prohibited behavior** — Do not mount live role administration, fetch accounts, change roles, trigger a save or replace grants.
9. **Desktop, tablet and mobile** — Keep a contained comparison table on desktop and labeled role sections on phones.
10. **Accessibility** — Use row and column headers and explicitly label checked and disabled states.
11. **Visual acceptance** — Sample memberships cannot be confused with the viewer’s actual access.
12. **Verification** — Compare the real sidebar and permissions before and after dismissal. Verify no administration calls.

### A03 Organization configuration

**P9 · planned visual interface**

1. **Objective and user** — Give system administrators a complete organization configuration interface.
2. **Route and RBAC** — `#/organization-configuration` · `admin.workspace` + `org.configure`.
3. **Files to inspect** — `pages/Admin/AdminPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Pair a department hierarchy with a selected department summary and parent relationships.
5. **Components** — Branch controls, name and parent fields, add/edit preview and confirmation.
6. **Data** — Fictional department IDs and parent labels shared with E04 and H01.
7. **Allowed interactions** — Expand the hierarchy, open details and inspect fixed add or edit forms.
8. **Prohibited behavior** — No department write, restructuring, reporting transfer or HR record changes.
9. **Desktop, tablet and mobile** — Present a split hierarchy and editor, then an indented list and phone sheet.
10. **Accessibility** — Use named disclosure controls with explicit parent and child labels.
11. **Visual acceptance** — Root departments, nested units and unassigned relationships are distinguishable.
12. **Verification** — Cross-check a hierarchy with E04 and verify no structural change after closing.

### A04 Feature flags

**P9 · planned visual interface**

1. **Objective and user** — Show administrators a feature catalog and rollout review.
2. **Route and RBAC** — `#/feature-flags` · `admin.workspace` + `feature_flag.manage`.
3. **Files to inspect** — `pages/Admin/AdminPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Group examples by area with a current status, audience and proposed change.
5. **Components** — Flag rows, disabled state switch, audience summary, history and change confirmation.
6. **Data** — Invented feature names, fixed states, audience labels and dated rollout examples.
7. **Allowed interactions** — Open a flag detail or review dialog from a separate action.
8. **Prohibited behavior** — No toggle mutation, configuration storage, rollout, navigation change or feature evaluation.
9. **Desktop, tablet and mobile** — Move audience and history under the flag name on narrow screens.
10. **Accessibility** — Pair every switch with a text state and give review buttons descriptive names.
11. **Visual acceptance** — Recorded and proposed states remain distinct and clearly fictional.
12. **Verification** — Dismiss a proposal and confirm the switch, sidebar and routes stay identical.

### A05 Integrations

**P9 · planned visual interface**

1. **Objective and user** — Present a complete integration catalog and configuration preview.
2. **Route and RBAC** — `#/integrations` · `admin.workspace` + `integration.manage`.
3. **Files to inspect** — `pages/Admin/AdminPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Show connected and disconnected examples with setup steps and sync history.
5. **Components** — Provider rows, scope summary, inactive configuration fields, sync timeline and confirmation.
6. **Data** — Fictional provider labels, sample timestamps and non-sensitive field hints.
7. **Allowed interactions** — Open setup, history and connection review panels.
8. **Prohibited behavior** — No credentials, OAuth, provider calls, testing, connecting, disconnecting or synchronization.
9. **Desktop, tablet and mobile** — Use a catalog beside details on desktop and stacked providers with a mobile sheet.
10. **Accessibility** — Give statuses text equivalents and make every step understandable without an icon.
11. **Visual acceptance** — Each provider has a full detail view with an explicit example status.
12. **Verification** — Check a disconnected entry and a failed sync example. Verify no network or credential collection.

### A06 Security audit

**P9 · planned visual interface**

1. **Objective and user** — Give authorized administrators a readable sample security history.
2. **Route and RBAC** — `#/security-audit` · `admin.workspace` + `audit.read_security`.
3. **Files to inspect** — `App.jsx`, `pages/Workspace/RoleAdministration.jsx`, `api/auth.api.js`, `api/staff.api.js`
4. **Layout** — Place scope and time above a dated event stream and change summary.
5. **Components** — Audit rows, visual filters, actor and target labels, before/after detail and reason.
6. **Data** — Invented access and staff event descriptions with fictional identifiers and times.
7. **Allowed interactions** — Open a detail, inspect filter options and expand change sections.
8. **Prohibited behavior** — No live audit component, protected audit read, filtering, export, deletion or real history.
9. **Desktop, tablet and mobile** — Keep aligned columns on desktop and a text timeline with stacked changes on phones.
10. **Accessibility** — Read actor, action, target and time in order and label both sides of a change.
11. **Visual acceptance** — Date order is clear and every view identifies the history as sample content.
12. **Verification** — Compare events with A00 and confirm both access and staff audit requests are absent.

### A07 System health

**P9 · planned visual interface**

1. **Objective and user** — Give system administrators a complete view of fictional service health.
2. **Route and RBAC** — `#/system-health` · `admin.workspace` + `system.health`.
3. **Files to inspect** — `pages/Admin/AdminPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Lead with sample time and service status, then availability trends, jobs and incident history.
5. **Components** — Service summaries, Chart.js series, job rows, incident timeline and detail panel.
6. **Data** — Invented services, status labels, job outcomes and dated series without operational identifiers.
7. **Allowed interactions** — Inspect tooltips, switch fixed sections and open incident details.
8. **Prohibited behavior** — No health probes, refresh timers, job execution, alerts or live claims.
9. **Desktop, tablet and mobile** — Place service state before the trend and convert jobs to labeled rows on mobile.
10. **Accessibility** — Use explicit status text, readable timestamps and plot equivalents.
11. **Visual acceptance** — The sample indicator and as-of time remain visible with healthy, degraded and missing examples.
12. **Verification** — Compare A00 and verify no health requests on mount, focus, detail or idle.

### A08 Fallback leave review

**P9 · planned visual interface**

1. **Objective and user** — Let eligible administrators inspect only fallback leave cases.
2. **Route and RBAC** — `#/fallback-leave-approvals` · `admin.workspace` + `leave.approve_fallback`.
3. **Files to inspect** — `pages/Admin/AdminPages.jsx`, `components/SharedUI.jsx`
4. **Layout** — Show routing context before pending and historical examples with decision review.
5. **Components** — Fallback list, route reason, dates, hours, fixed decision reason and confirmations.
6. **Data** — Only explicitly fallback-routed fictional requests, separate from M03.
7. **Allowed interactions** — Switch prepared sections and open review or decision confirmations.
8. **Prohibited behavior** — No decision, routing change, balance adjustment, manager queue or broad HR access.
9. **Desktop, tablet and mobile** — Keep the fallback label by the request on desktop and at the top of the phone sheet.
10. **Accessibility** — Explain the routing reason in text and label the disabled final decisions.
11. **Visual acceptance** — Each visible case clearly identifies its fallback path and requested hours.
12. **Verification** — Compare IDs against M03 and ensure no changes to the queue or E07 after dismissal.
