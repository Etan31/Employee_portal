# Nexus frontend execution roadmap

**P0 · 20 December 2026 · Approved direction, implementation pending**

The portal keeps its existing sign-in, identity services, route registry and permission checks. Business features without a working frontend integration will read a single public-safe fictional JSON file. Users can inspect records and try forms without creating business transactions.

**Review boundary.** P0 changes planning documents, the prompt helper and the unconditional project Stop hook only. No application changes, file deletions, account provisioning, build, test run or commit. Stop after P0 for review. The preview data and all behavior described as a target below remain future work.

[Execution order](#execution-order) · [Flow inventory](#flow-inventory) · [Data contract](#preview-account-and-json-contract) · [KEEP list](#protected-foundation) · [Deletion manifest](#deletion-manifest) · [Decisions](#decision-changelog)

## Execution order

| Phase | Deliverable | Exit condition |
|---|---|---|
| P0 | Roadmap, [control inventory](ui-control-inventory.md), [prompt guide](prompt/README.md), [flow cards](prompt/frontend-first-ui-completion-prompts.md), project hook | Docs agree on decisions and constraints. Stop for review. |
| P1 | Protection baseline | Trace every retained security assertion and static or dynamic import before touching a dependency. Record baseline failures and incompatible removals. |
| P2 | Read-only asset and loader | One validated public-safe file is available through existing static serving. Failures are recoverable and isolated from live identity. |
| F01–F05 | Shared foundation | Normal sign-in, invitations, workspace shell, search and notifications retain their gates. |
| E01–E12 | Employee | Both dashboard entries agree. Existing employee services remain live and previews cannot write. |
| M01–M06 | Manager | Team views and review drafts stay within the supplied examples. |
| H01–H10 | HR Administrator | Fictional HR summaries are separate from the existing live staff form. |
| S01–S05 | Support Agent | Tickets, knowledge and analytics use supplied support data. |
| A01–A08 | System Administrator | Protected account, role and audit services stay intact. Unsupported tools explain their limits. |
| C01 | Conditional cleanup | Recheck the manifest and all imports. Remove only explicitly authorized, unreferenced items with retained coverage intact. Report blocked items. |
| V01 | Final reconciliation | Reconcile the 40 URLs and 46 cards with observed behavior, build and existing checks. Report unverified roles separately. |

Use **one card per session**. Read the [prompt guide](prompt/README.md) before starting. For planning or replanning, ask **at least five distinct clarification questions** about unresolved decisions. Wait for answers, document the decisions, present the plan and stop for approval. Do not reopen the seven settled choices below during routine execution.

### Approved choices

1. Use one existing Employee-only Supabase test account with its current grants.
2. Publish fictional, public-safe JSON through existing static hosting.
3. Allow unsaved form previews with final submission disabled.
4. Reconnect the existing HR staff and invitation-request interface inside the current lifecycle page.
5. Keep Employee Records as a limited fictional employment summary.
6. Show only report figures supported by supplied data.
7. Permit minimal setup changes to existing tests only when all security assertions survive. Block incompatible deletions.

### Limits for every phase

- Frontend only, pnpm only, existing dependencies. No new REST endpoints, RPCs, SQL, schema, RLS, role, grant or deployment changes. Migration 010 is context only. Do not wire new business writes.
- Keep existing routing, authentication and authorization. No alternate entry, persona switching, simulated business store, fictional mutations, fake successes or demo banners.
- Keep the current layout and visual system. No redesign, animation, new domains, payroll, Sales & Leasing, multi-company switching or break-glass code.
- No new automated tests. Preserve security and service-isolation coverage. No commits unless requested. Preserve the entire `docs/notes/` directory, including `Initials.md` and any future notes.
- A preview label belongs next to the data. Use “Sample data · Read-only” and “Preview only. Changes cannot be saved.” No preview operation may alter records, grant access, send email or claim persistence.
- Every later UI card inherits the [completion checks](prompt/frontend-first-ui-completion-prompts.md#completion-checks). Never mark missing evidence as a pass.

## Flow inventory

[Current control evidence](ui-control-inventory.md) describes the checkout before implementation. The following inventory defines the **target**. Each linked row opens one six-field prompt card with its own scope and acceptance criteria.

| Disposition | Meaning |
|---|---|
| INCLUDED | Keep the existing protected functionality or deliver the specified read-only view and draft behavior. |
| PLACEHOLDER | Retain the URL and gates. Use `PageStub` with an honest unavailable message, no fake data and a permitted return path. |
| REMOVED | Retire the specified action or simulation after its replacement and security checks are ready. No registered URL is removed. |

**40 registered URLs** comprise 11 shared entries and 29 workspace modules. Of these, 35 are INCLUDED and 5 are PLACEHOLDER. The 46 cards also cover login, invitation acceptance, shell controls and multiple flows on one page. Route counts come from the registry. Several cards share a URL.

The [registry](../client/src/data/nav.js), [route dispatch](../client/src/App.jsx) and [access helpers](../client/src/utils/access.js) govern all entries. Use current grants from `get_access_context`. A workspace or role label grants no extra rights. The 31 hidden entries are absent from primary navigation but still require their registered checks. Preserve neutral hashes, login return destinations, unauthorized responses and 404 handling. There are no new workspace-root or notification routes.

The last column describes the target. Data paths use the JSON contract below. “Live” identifies an existing service, “Local” is limited to real device preferences and “None” requires no data. All cards also handle applicable loading, empty, error, retry and denied states in plain language.

### Shared foundation

All five roles use these flows. Sign-in and invitation acceptance are separate App branches. The shell checks each destination before showing a link.

| Flow card | Entry | Gate | Blob fields or existing source | Key states | Decision |
|---|---|---|---|---|---|
| [F01 Sign in and out](prompt/frontend-first-ui-completion-prompts.md#f01-sign-in-and-out) | `#/login` | Public-only login, authenticated logout | Live Auth | Busy, invalid credentials, return destination, logout failure | INCLUDED |
| [F02 Accept invitation](prompt/frontend-first-ui-completion-prompts.md#f02-accept-invitation) | `#/accept-invitation` | Invited Auth session and server acceptance checks | Live invitation | Checking, missing or expired link, confirmation, completion | INCLUDED |
| [F03 Workspace home and navigation](prompt/frontend-first-ui-completion-prompts.md#f03-workspace-home-and-navigation) | `#/dashboard` | Any of `dashboard.read`, `manager.workspace`, `hr.workspace`, `support.workspace`, `admin.workspace` | Live grants | Single or multiple workspaces, denied link, 404, recovery | INCLUDED |
| [F04 Search pages and people](prompt/frontend-first-ui-completion-prompts.md#f04-search-pages-and-people) | Header search | Target route gates, `directory.read` for people | Live directory | Query, results, no matches, retry, work details | INCLUDED |
| [F05 Notifications](prompt/frontend-first-ui-completion-prompts.md#f05-notifications) | Header bell | `notification.read` | `employee.notifications` | Read and unread, empty, load failure, retry | INCLUDED |

### Employee

These features also appear for other users with the corresponding grants. The employee view of `#/dashboard` requires `dashboard.read`. The hidden `#/my-dashboard` shortcut renders the same employee component directly.

| Flow card | Entry | Gate | Blob fields or existing source | Key states | Decision |
|---|---|---|---|---|---|
| [E01 Employee dashboard](prompt/frontend-first-ui-completion-prompts.md#e01-employee-dashboard) | `#/dashboard`, `#/my-dashboard` | `dashboard.read` | `employee.highlights`, `employee.shifts`, `employee.attendance`, `employee.leaveRequests`, `shared.calendarEvents` | Summary, authorized links, empty widgets, unavailable requests | INCLUDED |
| [E02 My profile](prompt/frontend-first-ui-completion-prompts.md#e02-my-profile) | `#/profile` | `profile.self` | Live profile and `my_staff_record` | Identity, roles, missing employment, error | INCLUDED |
| [E03 Employee directory](prompt/frontend-first-ui-completion-prompts.md#e03-employee-directory) | `#/employees` | `directory.read` | Live `staff_directory` | Search, department, clear, empty, work details | INCLUDED |
| [E04 Organization](prompt/frontend-first-ui-completion-prompts.md#e04-organization) | `#/org-view` | `org.read` | Live `staff_directory`, also requires `directory.read` | Chart, tree, list, reporting issue, print | INCLUDED |
| [E05 Attendance history](prompt/frontend-first-ui-completion-prompts.md#e05-attendance-history) | `#/time-management` | `time.self` | `employee.shifts`, `employee.attendance` | Open or closed shift, missing punch, week or month, empty period | INCLUDED |
| [E06 Attendance corrections](prompt/frontend-first-ui-completion-prompts.md#e06-attendance-corrections) | `#/time-management` | `time.self` | `employee.corrections`, `employee.attendance` | History, draft, invalid time, cancel | INCLUDED |
| [E07 Leave balances and requests](prompt/frontend-first-ui-completion-prompts.md#e07-leave-balances-and-requests) | `#/time-management` | `time.self` | `shared.leaveTypes`, `employee.leaveBalances`, `employee.leaveRequests`, `shared.holidays` | Balances, pending, history, draft, validation | INCLUDED |
| [E08 Calendar](prompt/frontend-first-ui-completion-prompts.md#e08-calendar) | `#/calendar` | `calendar.read` | `shared.holidays`, `shared.calendarEvents`, `employee.leaveRequests` | Today, month change, filters, upcoming, empty period | INCLUDED |
| [E09 Task Box](prompt/frontend-first-ui-completion-prompts.md#e09-task-box) | `#/task-box` | `task.self` | `employee.tasks` | Assigned, raised, priority, details, draft | INCLUDED |
| [E10 Helpdesk](prompt/frontend-first-ui-completion-prompts.md#e10-helpdesk) | `#/helpdesk` | `ticket.self` | `employee.tickets`, `shared.ticketCategories`, `shared.faqs` | List, detail, public replies, FAQ, draft | INCLUDED |
| [E11 HR policies](prompt/frontend-first-ui-completion-prompts.md#e11-hr-policies) | `#/hr-policies` | `policy.read` | `shared.policies` | Search, category, clear, content, acknowledgment status | INCLUDED |
| [E12 Settings](prompt/frontend-first-ui-completion-prompts.md#e12-settings) | `#/settings` | `preferences.self` | Local display preferences only | Tabs, format choice, storage failure, unavailable delivery | INCLUDED |

### Manager

Every route requires **`manager.workspace`** plus its listed capability. Team previews show fictional direct reports. No employment editing, reporting transfers, immediate attendance corrections or balance changes.

| Flow card | Entry | Additional gate | Blob fields or existing source | Key states | Decision |
|---|---|---|---|---|---|
| [M01 Team overview](prompt/frontend-first-ui-completion-prompts.md#m01-team-overview) | `#/team` | `team.read` | `manager.team`, `manager.attendance`, `manager.tasks` | Roster, search, daily status, details, no reports | INCLUDED |
| [M02 Team calendar](prompt/frontend-first-ui-completion-prompts.md#m02-team-calendar) | `#/team-calendar` | `team.read` | `manager.calendar`, `shared.holidays` | Date range, person filter, empty period | INCLUDED |
| [M03 Leave review](prompt/frontend-first-ui-completion-prompts.md#m03-leave-review) | `#/leave-approvals` | `leave.approve` | `manager.leaveApprovals` | Routed pending, history, detail, decision draft | INCLUDED |
| [M04 Attendance exceptions](prompt/frontend-first-ui-completion-prompts.md#m04-attendance-exceptions) | `#/attendance-exceptions` | `attendance.review` | `manager.attendance`, `manager.corrections` | Exceptions, corrections, detail, pending review | INCLUDED |
| [M05 Team tasks](prompt/frontend-first-ui-completion-prompts.md#m05-team-tasks) | `#/team-tasks` | `task.assign_team` | `manager.tasks`, `manager.team` | Assignee filter, details, assignment draft | INCLUDED |
| [M06 Team reports](prompt/frontend-first-ui-completion-prompts.md#m06-team-reports) | `#/team-reports` | `team.report.read` | `manager.reports`, `manager.attendance`, `manager.tasks`, `manager.calendar` | Period, available metrics, insufficient data | INCLUDED |

### HR Administrator

Every route requires **`hr.workspace`** plus its listed capability. Keep fictional summaries separate from the real staff form. HR requests provisioning. Only authorized account administrators deliver invitations or change account access.

| Flow card | Entry | Additional gate | Blob fields or existing source | Key states | Decision |
|---|---|---|---|---|---|
| [H01 HR people directory](prompt/frontend-first-ui-completion-prompts.md#h01-hr-people-directory) | `#/people-administration` | `employee.read_private` | `hr.employmentSummaries` | Search, department, status, counts, details | INCLUDED |
| [H02 Employee Records](prompt/frontend-first-ui-completion-prompts.md#h02-employee-records) | `#/employee-records` | `employee.read_private` | `hr.employmentSummaries` | Employee selection, work summary, missing fields, empty roster | INCLUDED |
| [H03 HR attendance](prompt/frontend-first-ui-completion-prompts.md#h03-hr-attendance) | `#/attendance-administration` | `attendance.read_hr` | `hr.attendance`, `hr.employmentSummaries` | Date, employee, exceptions, empty results | INCLUDED |
| [H04 Employee lifecycle](prompt/frontend-first-ui-completion-prompts.md#h04-employee-lifecycle) | `#/employee-lifecycle` | `employee.update_employment` | Live `staff_administration` and existing identity actions | Add, edit, department, manager, reason, request, retry | INCLUDED |
| [H05 Leave policies](prompt/frontend-first-ui-completion-prompts.md#h05-leave-policies) | `#/leave-policies` | `leave.policy.manage` | `shared.leaveTypes`, `hr.leavePolicies` | Type catalog, effective date, rules, draft | INCLUDED |
| [H06 Leave adjustments](prompt/frontend-first-ui-completion-prompts.md#h06-leave-adjustments) | `#/leave-adjustments` | `leave.adjust` | `hr.leaveLedger`, `hr.employmentSummaries`, `shared.leaveTypes` | Person, type, history, signed hours, reason | INCLUDED |
| [H07 Holiday calendar](prompt/frontend-first-ui-completion-prompts.md#h07-holiday-calendar) | `#/holiday-administration` | `holiday.manage` | `shared.holidays` | Year, details, empty year, draft | INCLUDED |
| [H08 Policies and acknowledgments](prompt/frontend-first-ui-completion-prompts.md#h08-policies-and-acknowledgments) | `#/policy-administration` | `policy.publish` | `hr.policySummaries`, `shared.policies` | Versions, audience, counts, publication preview | INCLUDED |
| [H09 HR requests](prompt/frontend-first-ui-completion-prompts.md#h09-hr-requests) | `#/people-requests` | `hr.request.read` | None | Unavailable, authorized return | PLACEHOLDER |
| [H10 HR reports](prompt/frontend-first-ui-completion-prompts.md#h10-hr-reports) | `#/people-reports` | `hr.report.read` | `hr.reports`, `hr.employmentSummaries`, `hr.leaveLedger` | Headcount, department totals, date coverage, missing metrics | INCLUDED |

### Support Agent

Every route requires **`support.workspace`** plus its listed capability. Queue views show fictional assignments. No queue membership or service-level enforcement is inferred from the file.

| Flow card | Entry | Additional gate | Blob fields or existing source | Key states | Decision |
|---|---|---|---|---|---|
| [S01 Queue inbox](prompt/frontend-first-ui-completion-prompts.md#s01-queue-inbox) | `#/queues` | `ticket.triage` | `support.queueTickets`, `shared.ticketCategories` | Search, queue totals, details, assignment preview | INCLUDED |
| [S02 Assigned tickets](prompt/frontend-first-ui-completion-prompts.md#s02-assigned-tickets) | `#/assigned-tickets` | `ticket.assigned` | `support.assignedTickets` | Detail, supplied messages, reply or note draft, status | INCLUDED |
| [S03 SLAs and escalations](prompt/frontend-first-ui-completion-prompts.md#s03-slas-and-escalations) | `#/escalations` | `ticket.escalate` | `support.escalations` | At risk, breached, empty list, unknown SLA | INCLUDED |
| [S04 Knowledge base](prompt/frontend-first-ui-completion-prompts.md#s04-knowledge-base) | `#/knowledge-base` | `knowledge.read` | `support.articles` | Search, category, content, no results | INCLUDED |
| [S05 Queue analytics](prompt/frontend-first-ui-completion-prompts.md#s05-queue-analytics) | `#/queue-analytics` | `queue.report.read` | `support.reports`, `support.queueTickets` | Queue, period, totals, unavailable metrics | INCLUDED |

### System Administrator

Every route requires **`admin.workspace`** plus its listed capability. System Administration covers access, security and the restricted fallback view. It grants no implicit HR access. Preserve every existing action check.

| Flow card | Entry | Additional gate | Blob fields or existing source | Key states | Decision |
|---|---|---|---|---|---|
| [A01 Invitations and accounts](prompt/frontend-first-ui-completion-prompts.md#a01-invitations-and-accounts) | `#/accounts` | `account.read` | Live `staff_administration`, invitation and access services | Requested, sending, sent, reconciliation, suspension, restoration, deactivation | INCLUDED |
| [A02 Roles and permissions](prompt/frontend-first-ui-completion-prompts.md#a02-roles-and-permissions) | `#/roles-permissions` | `role.assign` | Live role administration | Assignments, reason, validation, denial, refresh | INCLUDED |
| [A03 Organization configuration](prompt/frontend-first-ui-completion-prompts.md#a03-organization-configuration) | `#/organization-configuration` | `org.configure` | None | Unavailable, authorized return | PLACEHOLDER |
| [A04 Feature flags](prompt/frontend-first-ui-completion-prompts.md#a04-feature-flags) | `#/feature-flags` | `feature_flag.manage` | None | Unavailable, authorized return | PLACEHOLDER |
| [A05 Integrations](prompt/frontend-first-ui-completion-prompts.md#a05-integrations) | `#/integrations` | `integration.manage` | None | Unavailable, authorized return | PLACEHOLDER |
| [A06 Security audit](prompt/frontend-first-ui-completion-prompts.md#a06-security-audit) | `#/security-audit` | `audit.read_security` | Live `get_access_audit` and `get_staff_audit` | Chronology, empty, retry, denial | INCLUDED |
| [A07 System health](prompt/frontend-first-ui-completion-prompts.md#a07-system-health) | `#/system-health` | `system.health` | None | Unavailable, authorized return | PLACEHOLDER |
| [A08 Fallback leave review](prompt/frontend-first-ui-completion-prompts.md#a08-fallback-leave-review) | `#/fallback-leave-approvals` | `leave.approve_fallback` | `admin.fallbackApprovals` | Routed pending, details, decision draft, empty queue | INCLUDED |

### Removed controls and duplicate flows

| Decision | Surface | Treatment |
|---|---|---|
| INCLUDED once | Dashboard | Keep `#/dashboard` as the shared landing page. Preserve `#/my-dashboard` as the employee shortcut. One employee dashboard implementation, one employee card. |
| INCLUDED separately | Tasks and tickets | Tasks use critical, high, medium, low and assignment or creator relationships. Tickets use urgent, high, normal and requester, queue or assignee relationships. Keep separate IDs, states and drafts. |
| INCLUDED separately | Directory, HR and accounts | E03 uses real work fields. H01 and H02 use the same fictional employment summaries. H04 uses only protected real staff records. A01 owns invitation delivery and eligibility. Never join a fictional ID to a real record. |
| REMOVED | Persona entry, switching, reset, banner, simulated roles and store | Retire the complete alternate execution path after dependencies are cleared. Keep the authorized workspace selector. |
| REMOVED | Fake mutations | Remove local clock punches, approval effects, ledger edits, saved ticket or task rows, notification read mutations, policy changes and transfer histories. Drafts never alter results. |
| REMOVED | Unmapped dashboard requests | Retire flow, letter, feedback, advance, expense, separation, shift change, overtime, travel and training tiles. Keep only honest, authorized navigation to existing pages. |
| REMOVED | Misleading controls | Remove fake uploads, inactive exports, unsupported report filters, invented health and sync states, local rollout toggles and fake saves. |

## Preview account and JSON contract

### Account and hosting

Use one normal Supabase Auth test user with **Employee access only**. Keep its usual sign-in, access refresh, RLS and logout. No credentials, account selection, special claims, grant changes or provisioning scripts. The account can verify employee behavior and denied elevated routes. Use only existing authorized access for elevated manual checks. Mark any unavailable success path unverified.

P2 will supply `client/public/data/portal-preview.v1.json`. The browser reads `GET /data/portal-preview.v1.json` on the same origin. [Vite](../vite.config.js) already uses `client/public` and `client/dist`. [Vercel](../vercel.json) serves the built asset directly. [Express](../server/app.js) serves the same output on Render. No upload handler or business API is required.

**The file is public.** Anyone can request every collection without signing in. RLS protects existing database operations only. The entire file must be safe for public distribution, including HR, support and fallback examples. Exclude real or copied personal data, sensitive case details, private notes, credentials, tokens, Auth identifiers, grants, live audit data, attachments and document URLs. Never supply identity, permissions or access decisions from JSON.

### Version 1 shape

An empty array means a valid, empty collection. Required keys are shown below. This example specifies the future asset and creates no file.

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-12-20T00:00:00Z",
  "timezone": "Asia/Manila",
  "source": "fictional-preview",
  "employee": {
    "highlights": [], "notifications": [], "shifts": [], "attendance": [],
    "corrections": [], "leaveBalances": [], "leaveRequests": [], "tasks": [], "tickets": []
  },
  "shared": {
    "holidays": [], "calendarEvents": [], "leaveTypes": [],
    "policies": [], "ticketCategories": [], "faqs": []
  },
  "manager": {
    "team": [], "attendance": [], "corrections": [], "leaveApprovals": [],
    "calendar": [], "tasks": [], "reports": []
  },
  "hr": {
    "employmentSummaries": [], "attendance": [], "leavePolicies": [],
    "leaveLedger": [], "policySummaries": [], "reports": []
  },
  "support": {
    "queueTickets": [], "assignedTickets": [], "escalations": [],
    "articles": [], "reports": []
  },
  "admin": { "fallbackApprovals": [] }
}
```

### Record fields and consistency

Every row has a stable fictional string `id`. Reference only fictional IDs within this snapshot. Use ISO `YYYY-MM-DD` business dates, UTC timestamps, explicit timezone and numeric hours. Use `null` for unknown optional values. An absent measure is never zero by default.

| Collection or record family | Fields used by the frontend |
|---|---|
| Team and employment summaries | `displayName`, `jobTitle`, `department`, `managerLabel`, `employmentStatus`. Keep the record limited to these work labels and its ID. |
| Highlights and notifications | `title`, `message`, `createdAt`. Notifications also have `category` and `isRead`. |
| Shifts, attendance and corrections | `businessDate`, fictional `employeeId` for group views. Shifts have `startAt`, `endAt`. Attendance has `clockInAt`, `clockOutAt`, `workedHours`, `lateMinutes`, `exception`. Corrections have `punchType`, `proposedAt`, `status`. |
| Leave types, policies, balances and ledger | Types have `name`, `paid`, `requiresAttachment`. Reference `leaveTypeId` for rules, balances and entries. Use `effectiveDate`, `accrualHours`, `capHours` for rules, `balanceHours` for balances, and `employeeId`, `date`, `deltaHours`, `beforeHours`, `afterHours` for entries. |
| Leave requests, reviews and team calendar | `employeeId`, `leaveTypeId`, `startDate`, `endDate`, `hours`, `status`, `routing`. Use `manager` or `fallback` explicitly for reviews. Only approved ranges belong on the team calendar. Omit personal reasons. |
| Holidays and calendar events | `date`, `title`, `kind`, optional `paid` for holidays. Use only public-safe descriptions. |
| Tasks | `title`, `description`, `creatorLabel`, `assigneeLabel`, `priority`, `status`, `dueDate`, optional `labels`. Employee rows carry `assignedToMe` and `raisedByMe`. |
| Tickets, categories and escalations | `subject`, `description`, `categoryId`, `queueLabel`, `requesterLabel`, `assigneeLabel`, `priority`, `status`, `publicMessages` with `body` and `createdAt`. Categories have `name`. Escalations refer to `ticketId`, `slaState`, `ownerLabel`, `asOf`. |
| Policies, articles, FAQs and policy summaries | `title`, `category`, `content`, `status` for published reading. Policies include `owner`, `version`, `effectiveDate`, `acknowledgmentStatus`. HR summaries carry `policyId`, `version`, `audienceLabel`, `acknowledged`, `total`. FAQs have `question`, `answer`. |
| Reports | `periodStart`, `periodEnd`, `metrics`, `sourceCount` and optional `queueLabel`. Show a supplied metric or derive it from complete, matching rows. Never fabricate a denominator or trend. |

Keep shared examples consistent across collections by ID, version and period. Role sections are presentation groupings of fictional records. They do not establish row authorization.

### Loading and failure behavior

1. Resolve the real session and route or control grant before requesting preview content. A denied child must not mount. Preserve live identity services even when the asset fails.
2. Use the existing app-data hook for one read-only fetch per active application context, with explicit retry. Check HTTP status, JSON content, version, source, timezone, collection shapes and the fields used by each view. Reject a missing asset that returns the SPA HTML fallback.
3. Keep the snapshot in memory. Distinguish loading, valid empty data, failed or unsupported data and lack of permission. No silent fixture fallback. Show the snapshot date and keep the current browser time separate.
4. Allow query, selection, form drafting, validation and cancel. Disable final actions and block keyboard submission. No fake new rows, success notices, uploads, status changes or local business persistence.
5. On logout, account change or revoked access, discard affected data and drafts and ignore stale requests. Leave existing Auth storage and legitimate navigation preferences alone.

### Open assumptions for later review

- Publish the asset with the normal static deployment and replace it when refreshing the snapshot. No server upload or scheduled regeneration is planned.
- Use the supplied snapshot date for reports. Missing or out-of-period data produces an explicit unavailable result.
- Availability of existing elevated accounts for manual verification is unknown. Never broaden the Employee account for coverage.
- Some isolation assertions explicitly exercise the retiring runtime. P1 must distinguish genuinely equivalent setup changes from incompatible removals. Keep unresolved dependencies and report the conflict before deletion.

## Protected foundation

**KEEP** every item below. Only the named simulation branches in the manifest may be considered for later removal. Paths starting with `pages/`, `layouts/`, `hooks/`, `components/`, `data/`, `lib/` and the client API modules below are relative to `client/src/`.

| Boundary | KEEP |
|---|---|
| Routing and access | `App.jsx` dispatch, guards and identity remount, `data/nav.js`, `utils/access.js`, `hooks/useNavigation.js`, `hooks/workspace.hooks.js`, `components/ProtectedRoute/ProtectedRoute.jsx`, `pages/Workspace/DashboardHome.jsx`, `pages/Workspace/Workspace.jsx`, `pages/ErrorPage/*`, `components/ErrorBoundary/ErrorBoundary.jsx`, `pages/PageStub/PageStub.jsx` |
| Identity | `main.jsx`, live paths in `hooks/auth.hooks.jsx`, `lib/supabaseClient.js`, `api/auth.api.js`, `api/staff.api.js`, login, invitation acceptance, staff forms, profile reader, directory, organization, roles and audit. Preserve `get_access_context`, current capability codes, sign-out, refresh and session isolation. |
| Server and database | Repository-root `shared/authorization.js`, `server/**`, `api/index.js`, `scripts/sync-identity.mjs`, `supabase/bootstrap.sql` and all migrations, particularly `006_rbac.sql`, `007_hr_support_authorization.sql`, `008_identity_foundation.sql`, `009_permission_gaps.sql`, `010_attendance_leave.sql`. Read only. |
| Personal notes and history | **`docs/notes/**`**, including `docs/notes/Initials.md`, and prior entries of `docs/activity-log.md`. No directory-wide cleanup. |

### Test disposition

All paths below start at `tests/`. **KEEP all 23 test files and their support files. Zero whole-file deletions qualify at P0.** A file is eligible for a future deletion only if every assertion is solely about simulation and none protects security, service isolation, authorization, identity, routing or other retained functionality.

| KEEP files | Evidence to preserve |
|---|---|
| `api-rbac.test.mjs`, `rbac.test.mjs`, `rbac-existing-codes.test.mjs` | Missing or invalid sessions, fresh permissions, ownership, RLS, grants, retries, escalation and last-admin protections |
| `rbac.browser.mjs`, `protected-route.test.mjs` | Login destinations, neutral hashes, workspace selection, direct denial before fetch, revocation and 404 |
| `exported-authorization.test.mjs`, `permission-gaps.test.mjs` | Exported combinations, malformed access, explicit grants, no silent restoration |
| `identity.test.mjs`, `identity.browser.mjs`, `identity-sync.test.mjs`, `invitations.test.mjs` | Staff scope, lifecycle, sync retries, trusted invitation email, acceptance, delivery failure and reconciliation |
| `attendance-leave.test.mjs` | Existing attendance, leave, fallback, self-approval, balances and direct-write denial |
| `org-view.test.mjs` | Orphans, cycles, invalid links and mixed simulation imports |
| `demo-session.test.mjs`, `demo-contracts.test.mjs` | Self-only edits, directory projection, cross-role privacy, queue isolation, denied operations, invalid state |
| `demo-boundary.browser.mjs`, `demo-contracts.browser.mjs` | No live-service leakage, retained Auth client isolation, session restoration, production exclusion, validation |
| `employees.browser.mjs`, `profile.browser.mjs` | Work-field projection, private-field exclusion and no live-service calls from simulated actions |
| `hr-directory.browser.mjs`, `hr-records.browser.mjs`, `team-overview.browser.mjs` | HR scope, private-field exclusion, transfer and reporting integrity, service isolation |
| `shell.browser.mjs` | Workspace and menu gates, search, keyboard behavior, logout failure, notification permission and isolation |
| `helpers/exported-authorization.mjs`, `fixtures/exported-authorization.json`, `fixtures/shell-controls.html`, `fixtures/shell-controls.jsx` | Retained test setup, exported grants and independent shared-control checks |

**P1 review points.** `test:rbac` runs `tests/*.test.mjs`, including imports from the retiring store. Check browser dynamic imports and injected session keys as well. `identity.browser.mjs` expects the real HR form at `#/employee-lifecycle` and a different directory no-match message from the current page. `shell.browser.mjs` references the current notification module and local mark-read controls. These are source observations. No tests ran during P0.

Preserve the behavior each security assertion exercises. Minimal setup changes in an existing test are allowed only if the same check remains effective. No new cases, skipping, weakening, replacing a check with a constant, or keeping a hidden application simulation to satisfy a test. If the assertion fundamentally requires a removed feature, block that removal and bring the specific conflict back for review.

## Deletion manifest

**Future candidates only. No deletion is authorized by P0.** Wire first, delete second. For every row, verify static imports, lazy imports, re-exports, test fixtures, runtime paths and references. Each replacement must work first. Protect every item in the KEEP list. Never remove a dependency with a remaining consumer or unresolved assertion.

### Whole simulation files

Paths here are relative to `client/src/`.

| Candidate | Why it can retire | Required first |
|---|---|---|
| `data/demoAccess.js`, `data/demoCapabilities.js` | Fabricated identities and grants | Resolve all access exclusively through real Auth and verify navigation and test imports. |
| `data/demoPersonas.js`, `data/demoMode.js` | Persona seeds, alternate entry and mode guard | Remove entry points, prove no alternate access path and preserve service-isolation checks. |
| `data/demoSession.js`, `data/demoStore.js`, `data/demoMigration.js` | Tab persistence, commands, subscriptions and upgrades | Replace all record consumers, reset handlers and subscriptions. Clear retained test dependencies. |
| `data/demoEntities.js`, `data/demoContracts.js` | Fictional seed and mutable simulation model | Validate the read-only asset independently. No copied private seed content or mutation schema. |
| `data/demoOperations.js`, `data/demoSelectors.js`, `data/demoPageAdapters.js` | Fictional writes, persona projections and legacy conversions | Wire read-only views and local drafts, inventory every mixed test and block incompatible deletion. |
| `api/demo.api.js` | Fake role, audit and staff responses | Preserve real auth and staff adapters, invitation checks and no-leakage coverage. |
| `pages/Manager/DemoTeamOverview.jsx` | Persona-only team editor | Complete M01, clear its import in `pages/Manager/ManagerPages.jsx` and resolve browser coverage. |

### Mixed files and sample records

**Keep each mixed file.** Retire only the identified branch or obsolete record exports once their replacements are ready.

| Path under `client/src/` | Removable portion and prerequisite |
|---|---|
| `App.jsx` | Remove reset/error UI and alternate provider key only after retaining user-keyed remount and every original route and guard. |
| `hooks/auth.hooks.jsx`, `lib/supabaseClient.js` | Remove fabricated access, persona state, reset and mode-specific pause or guard behavior only after protecting real session resolution, refresh, sign-out, stale results and service isolation. |
| `api/auth.api.js`, `api/staff.api.js` | Remove fake dispatch only after real RPCs, ownership and field checks, bearer-token delivery and denied operations are preserved. |
| `hooks/appData.hooks.jsx`, `hooks/useClock.js` | Replace both mutable record providers and fake punch state with the read-only loader and actual time display. Clear all command consumers first. |
| `layouts/DashboardLayout/DashboardLayout.jsx`, `components/SharedUI.jsx` | Retire persona, reset, fictional notices, `DemoBanner` and `RoleSwitcher` after F03–F05 and all banner consumers. Preserve menus, workspace selection, search, table feedback, panels, confirmation and keyboard behavior. |
| `pages/Login/Login.jsx`, `pages/Workspace/AcceptInvitation.jsx` | Remove alternate entry or denial only after F01–F02 preserve login and onboarding. |
| `pages/Workspace/StaffAdministration.jsx`, `pages/Workspace/RoleAdministration.jsx` | Retire fictional conditions after H04, A01, A02 and A06 preserve live actions, reasons and audit. |
| `pages/Profile/Profile.jsx`, `pages/Employees/Employees.jsx`, `pages/Organization/Organization.jsx`, `components/OrgChartView/OrgChartView.jsx` | Remove fictional detail editor, alternate directory and subscriptions after E02–E04 preserve protected reads and privacy. |
| `pages/Dashboard/Dashboard.jsx`, `pages/TimeManagement/TimeManagement.jsx`, `pages/Calendar/Calendar.jsx` | Retire sample widgets, fabricated punches, requests and events after E01 and E05–E08 use the same snapshot. |
| `pages/TaskBox/TaskBox.jsx`, `pages/Helpdesk/Helpdesk.jsx`, `pages/HRPolicies/HRPolicies.jsx`, `pages/Settings/Settings.jsx` | Replace fixture reads, temporary writes, persona preferences and banner consumers after E09–E12. Preserve functioning device preferences. |
| `pages/Manager/ManagerPages.jsx`, `pages/HR/HRPages.jsx`, `pages/HR/EmployeeRecords.jsx` | Replace inline fixtures, simulated changes, private tabs and lifecycle board only after M and H cards. Keep registered exports. |
| `pages/Support/SupportPages.jsx`, `pages/Admin/AdminPages.jsx` | Remove fixture arrays, false operational indicators and inert actions after S and A cards provide previews or stubs. |
| `data/tasks.js`, `data/people.js`, `data/notifications.js`, `data/helpdesk.js`, `data/policies.js`, `data/timeManagement.js` | Retire record exports once every importing page, provider and retained check has migrated. Keep useful presentation constants. |
| `data/apps.js`, `data/requests.js`, `data/shift.js`, `data/calendarEvents.js`, `data/settings.js` | Retire unsupported entries and fixed business records after consumers use the approved source. Keep authorized links, calendar labels, date helpers and working device options. |
| `layouts/DashboardLayout/DashboardLayout.css`, `pages/Manager/Manager.css`, `pages/Login/Login.css` | Remove only unused simulation selectors after confirming no shared or live element uses them. |

### Documentation candidates

All historical files remain on disk in P0. They have no authority over current execution.

| Path | Disposition and prerequisite |
|---|---|
| `docs/demo-state-contract.md` | Retire obsolete simulation contracts only after the approved public snapshot replaces all consumers. |
| `docs/conversation/f02-demo-session-boundary.md` | Retire persona session instructions only after preserving the service-isolation findings and resolving affected checks. |
| `docs/conversation/f04-shell-completion.md` | Retire old shell instructions only after preserving applicable routing, keyboard, accessibility and isolation requirements. |
| `docs/frontend-role-ui-spec.md` | Retire the mock-access specification after the current inventory and cards are accepted and references are reconciled. |
| `docs/frontend-ui-audit.md` | Conditional retirement only when no active reference remains. Check links again at C01. |
| `docs/ui-control-inventory.md`, `docs/execution-roadmap.md`, `docs/prompt/frontend-first-ui-completion-prompts.md` | KEEP and rewrite in place at P0. Link from `README.md` and `docs/prompt/README.md`. |
| `docs/notes/` and all contents, `docs/activity-log.md` | **KEEP.** Personal notes stay untouched. Append significant decisions to the log without rewriting its history. |

## Decision changelog

| Date | Decision | Standing |
|---|---|---|
| 2026-11-28 | Keep the monolith, current folders, capability-based hash routing and small Express service. | Historical architecture retained. No new deployables or folder migration. |
| 2026-11-28 | RPC-first for protected data, Express for privileged work. | Historical context retained. This frontend plan adds no backend integrations or business writes. |
| 2026-11-28 | Old P0 architecture, deployment, backend and hardening order. | Superseded by this frontend sequence. Existing security remains mandatory. |
| 2026-11-28 | Preserve in-use modules until replacements exist. Defer exceptional access. | Wire first, delete second. Break-glass code stays excluded. |
| 2026-11-29 | F0 mock capabilities and development role switcher. | **SUPERSEDED** by real Auth, current grants and one Employee preview account. |
| 2026-11-29 | F0 visual restart and alternate design direction. | **SUPERSEDED** by preserving the existing UI without redesign or animation. |
| 2026-11-29 | F0 client-side clock actions. | **SUPERSEDED** by supplied attendance records and unavailable punch actions. |
| 2026-12-20 | P0 frontend-only replanning, five-question rule, one flow per session and protected notes. | Approved for documentation and unconditional Stop-hook removal only. Later execution needs separate authorization. |
