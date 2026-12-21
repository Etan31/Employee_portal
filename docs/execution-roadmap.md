# Nexus frontend completion and redesign

**Final direction · 21 December 2026 · P0 documentation only.** Both clarification rounds are complete. The owner reports F01–F03 implemented. Preserve those flows. P1–P12 are planned work. No application changes, package installation, deployment, cleanup or account changes belong to P0.

[Sequence](#execution-order) · [Copy-ready prompts](#copy-ready-prompts) · [Route and prompt index](#flow-inventory) · [Interaction rules](frontend-role-ui-spec.md#interaction-contract) · [Current behavior](ui-control-inventory.md) · [How to use a prompt](prompt/README.md)

## Scope

Deliver five role-specific dashboards, every registered page and its applicable secondary views. Preserve the Nexus name, logo and primary colors. Begin with the Employee Dashboard, establish the shared system from it, then apply the design across the portal. Use Lucide icons, Chart.js, subtle motion, and desktop, tablet and mobile layouts.

**The final decision on existing features is to keep the implementation and disconnect business operations from redesigned screens.** Preserve authentication, existing invitation acceptance, access resolution, authorization and navigation. Business screens display labeled, static fictional content from shared frontend modules. They may change the visible panel or dialog. They cannot query, edit, calculate transactions, validate drafts or persist anything.

This replaces the previous live identity pages, public JSON loader, working filters, local preferences, simulated actions, placeholder pages and conditional deletion plan. Existing code can still exhibit those behaviors until its phase is implemented. This document describes a target.

## Execution order

Work on one named card or shared task per session. The order determines dependencies. For the exact instructions use the [phase prompts](prompt/frontend-first-ui-completion-prompts.md#phase-prompts) and the [page index](#flow-inventory). Stop after the requested unit. Report evidence in the final response and append significant changes only to [activity-log.md](activity-log.md), using 1–3 short bullets covering what changed, how it was fixed, and why it matters. Do not create separate review, audit or completion Markdown files unless explicitly requested.

| Phase | Deliverable | Exit evidence |
|---|---|---|
| P0 | Update project documentation and prompts in place | Scope, route coverage, links and the twelve prompt fields checked. Stop before development |
| P1 | Audit current UI, permissions, components, service calls, storage, tests and dependencies | Baseline by route, including mount and focus effects, preserved paths and known test conflicts |
| P2 | E01 Employee Dashboard in the existing shell | Both employee entries display the reference design at three widths. Attendance, leave, tasks and requests agree with their static sources |
| P3 | Extract the shared design system from E01 | Tokens, Lucide, Chart.js and reusable components documented and checked against the reference |
| P4 | Redesign the shared shell, then F04 and F05 | Grouped navigation and access recovery still work. Search and notification panels are visual only |
| P5 | E02–E12 Employee pages, including the three Time Management views and Settings | All employee surfaces and E01 links agree. No business calls or device preference changes |
| P6 | M00 dashboard, then M01–M06 Manager | Team coverage, workload and ordinary leave examples agree |
| P7 | H00 dashboard, then H01–H10 HR Administrator | Workforce, lifecycle, HR requests and reporting interfaces complete |
| P8 | S00 dashboard, then S01–S05 Support Agent | Queue, assignment, SLA and article views agree |
| P9 | A00 dashboard, then A01–A08 System Administrator | All administration surfaces complete without account, grant, configuration or health operations |
| P10 | Complete remaining secondary interfaces and visual states | Per-page state checklist reconciled, including dialogs, confirmations and short screens |
| P11 | Audit responsiveness, accessibility and consistency across roles | Keyboard, touch, zoom, reduced motion and viewport findings resolved or listed |
| P12 | Verify frontend coverage and reconcile documentation | Route, account, permission, network and storage evidence recorded with outstanding limitations |

## Copy-ready prompts

P1 and P2 have already been prompted, according to the project owner. Start with P3 after confirming the P2 reference has been reviewed. Use a **new session for each prompt**, in the order below. Each code block is one prompt. If a session reports blocking failures or unfinished work, resolve them before moving on. Record failures and unverified evidence as directed by the completion checks.

These prompts refer Codex to the authoritative [shared instructions, cards and completion checks](prompt/frontend-first-ui-completion-prompts.md), so you do not need to paste those sections separately. P3 may also be split into independently requested groups if needed.

### P3 — Shared components

```text
Work on P3: Extract shared components. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, P3 section, and Completion checks. Use the reviewed P2 reference. Report the results and stop before P4.
```

### P4 — Shared shell, search and notifications

Use a new session for each of these three prompts.

```text
Work on P4: Restyle the shared shell only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, the P4 section, the F03 preservation check, and Completion checks. Report the results and stop before F04.
```

```text
Work on P4, F04: Search pages and people only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, the P4 section, the F04 card, and Completion checks. Report the results and stop before F05.
```

```text
Work on P4, F05: Notifications only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, the P4 section, the F05 card, and Completion checks. Report the results and stop before P5.
```

### P5 — Employee pages

Use a new session for each prompt.

```text
Work on P5, E02: My profile only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E02 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E03: Employee directory only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E03 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E04: Organization only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E04 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E05: Attendance history only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E05 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E06: Attendance corrections only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E06 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E07: Leave balances and requests only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E07 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E08: Calendar only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E08 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E09: Task Box only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E09 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E10: Helpdesk only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E10 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E11: HR policies only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E11 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P5, E12: Settings only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, E12 card, and Completion checks. Report the results and stop after this card.
```

### P6 — Manager pages

Use a new session for each prompt.

```text
Work on P6, M00: Manager dashboard only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, M00 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P6, M01: Team overview only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, M01 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P6, M02: Team calendar only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, M02 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P6, M03: Leave review only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, M03 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P6, M04: Attendance exceptions only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, M04 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P6, M05: Team tasks only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, M05 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P6, M06: Team reports only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, M06 card, and Completion checks. Report the results and stop after this card.
```

### P7 — HR Administrator pages

Use a new session for each prompt.

```text
Work on P7, H00: HR dashboard only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H00 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H01: HR people directory only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H01 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H02: Employee Records only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H02 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H03: HR attendance only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H03 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H04: Employee lifecycle only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H04 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H05: Leave policies only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H05 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H06: Leave adjustments only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H06 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H07: Holiday calendar only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H07 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H08: Policies and acknowledgments only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H08 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H09: HR requests only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H09 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P7, H10: HR reports only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, H10 card, and Completion checks. Report the results and stop after this card.
```

### P8 — Support Agent pages

Use a new session for each prompt.

```text
Work on P8, S00: Support dashboard only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, S00 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P8, S01: Queue inbox only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, S01 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P8, S02: Assigned tickets only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, S02 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P8, S03: SLAs and escalations only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, S03 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P8, S04: Knowledge base only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, S04 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P8, S05: Queue analytics only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, S05 card, and Completion checks. Report the results and stop after this card.
```

### P9 — System Administrator pages

Use a new session for each prompt.

```text
Work on P9, A00: System Administrator dashboard only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A00 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P9, A01: Invitations and accounts only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A01 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P9, A02: Roles and permissions only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A02 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P9, A03: Organization configuration only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A03 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P9, A04: Feature flags only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A04 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P9, A05: Integrations only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A05 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P9, A06: Security audit only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A06 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P9, A07: System health only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A07 card, and Completion checks. Report the results and stop after this card.
```

```text
Work on P9, A08: Fallback leave review only. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, A08 card, and Completion checks. Report the results and stop after this card.
```

### P10–P12 — Completion and review

Use a new session for each phase, in order.

```text
Work on P10: Complete secondary interfaces. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, P10 section, and Completion checks. Report the results and stop before P11.
```

```text
Work on P11: Review responsiveness and accessibility. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, P11 section, and Completion checks. Report the results and stop before P12.
```

```text
Work on P12: Reconcile coverage. Read docs/prompt/frontend-first-ui-completion-prompts.md and follow the Shared instructions, P12 section, and Completion checks. Report findings in the final response, append significant changes only to docs/activity-log.md, and stop after P12. Do not create a separate report file.
```

## Flow inventory

The [registry](../client/src/data/nav.js) contains **40 URLs**. There are 11 shared entries and 29 workspace modules. Nine entries appear in primary navigation and 31 are reached through other permitted links. [App.jsx](../client/src/App.jsx) handles login and invitation acceptance separately. Search and notifications are shell panels.

All 46 original flow IDs remain traceable. M00, H00, S00 and A00 add four dashboard briefs at the existing home URL. This yields **50 cards**, including three preservation checks and 47 planned visual cards. E01 covers both employee entries. E05–E07 are sections of one route. H09, A03, A04, A05 and A07 each require a complete interface. No registered page ends at a placeholder.

A plus sign means both capabilities are required. The home guard accepts any listed entry grant. The chosen dashboard and every widget still require their own permissions. Page titles describe the brief. Hashes and capability codes follow the registry.

### Shared foundation

| Card | Phase | Entry | Required access |
|---|---|---|---|
| [F01 Sign in and out](prompt/frontend-first-ui-completion-prompts.md#f01-sign-in-and-out) | Preserve | `#/login` | Public-only sign-in and authenticated logout |
| [F02 Accept invitation](prompt/frontend-first-ui-completion-prompts.md#f02-accept-invitation) | Preserve | `#/accept-invitation` | Existing invited session and acceptance checks |
| [F03 Workspace home and navigation](prompt/frontend-first-ui-completion-prompts.md#f03-workspace-home-and-navigation) | Preserve | `#/dashboard` | Any of `dashboard.read`, `admin.workspace`, `hr.workspace`, `manager.workspace`, `support.workspace` |
| [F04 Search pages and people](prompt/frontend-first-ui-completion-prompts.md#f04-search-pages-and-people) | P4 | Header search | Authorized shell and permitted route labels. People examples require `directory.read` |
| [F05 Notifications](prompt/frontend-first-ui-completion-prompts.md#f05-notifications) | P4 | Header bell | `notification.read`. Settings link also requires `preferences.self` |

### Employee

| Card | Phase | Entry | Required access |
|---|---|---|---|
| [E01 Employee dashboard](prompt/frontend-first-ui-completion-prompts.md#e01-employee-dashboard) | P2 | `#/dashboard` and `#/my-dashboard` | `dashboard.read` for the employee view |
| [E02 My profile](prompt/frontend-first-ui-completion-prompts.md#e02-my-profile) | P5 | `#/profile` | `profile.self` |
| [E03 Employee directory](prompt/frontend-first-ui-completion-prompts.md#e03-employee-directory) | P5 | `#/employees` | `directory.read` |
| [E04 Organization](prompt/frontend-first-ui-completion-prompts.md#e04-organization) | P5 | `#/org-view` | `org.read`. Retain `directory.read` for people details |
| [E05 Attendance history](prompt/frontend-first-ui-completion-prompts.md#e05-attendance-history) | P5 | `#/time-management` | `time.self` |
| [E06 Attendance corrections](prompt/frontend-first-ui-completion-prompts.md#e06-attendance-corrections) | P5 | `#/time-management` | `time.self` |
| [E07 Leave balances and requests](prompt/frontend-first-ui-completion-prompts.md#e07-leave-balances-and-requests) | P5 | `#/time-management` | `time.self` |
| [E08 Calendar](prompt/frontend-first-ui-completion-prompts.md#e08-calendar) | P5 | `#/calendar` | `calendar.read` |
| [E09 Task Box](prompt/frontend-first-ui-completion-prompts.md#e09-task-box) | P5 | `#/task-box` | `task.self` |
| [E10 Helpdesk](prompt/frontend-first-ui-completion-prompts.md#e10-helpdesk) | P5 | `#/helpdesk` | `ticket.self` |
| [E11 HR policies](prompt/frontend-first-ui-completion-prompts.md#e11-hr-policies) | P5 | `#/hr-policies` | `policy.read` |
| [E12 Settings](prompt/frontend-first-ui-completion-prompts.md#e12-settings) | P5 | `#/settings` | `preferences.self` |

### Manager

| Card | Phase | Entry | Required access |
|---|---|---|---|
| [M00 Manager dashboard](prompt/frontend-first-ui-completion-prompts.md#m00-manager-dashboard) | P6 | `#/dashboard` | `manager.workspace` for this workspace. Gate each widget by its target page |
| [M01 Team overview](prompt/frontend-first-ui-completion-prompts.md#m01-team-overview) | P6 | `#/team` | `manager.workspace` + `team.read` |
| [M02 Team calendar](prompt/frontend-first-ui-completion-prompts.md#m02-team-calendar) | P6 | `#/team-calendar` | `manager.workspace` + `team.read` |
| [M03 Leave review](prompt/frontend-first-ui-completion-prompts.md#m03-leave-review) | P6 | `#/leave-approvals` | `manager.workspace` + `leave.approve` |
| [M04 Attendance exceptions](prompt/frontend-first-ui-completion-prompts.md#m04-attendance-exceptions) | P6 | `#/attendance-exceptions` | `manager.workspace` + `attendance.review` |
| [M05 Team tasks](prompt/frontend-first-ui-completion-prompts.md#m05-team-tasks) | P6 | `#/team-tasks` | `manager.workspace` + `task.assign_team` |
| [M06 Team reports](prompt/frontend-first-ui-completion-prompts.md#m06-team-reports) | P6 | `#/team-reports` | `manager.workspace` + `team.report.read` |

### HR Administrator

| Card | Phase | Entry | Required access |
|---|---|---|---|
| [H00 HR dashboard](prompt/frontend-first-ui-completion-prompts.md#h00-hr-dashboard) | P7 | `#/dashboard` | `hr.workspace` for this workspace. Gate each widget by its target page |
| [H01 HR people directory](prompt/frontend-first-ui-completion-prompts.md#h01-hr-people-directory) | P7 | `#/people-administration` | `hr.workspace` + `employee.read_private`. Employment edit preview also requires `employee.update_employment` |
| [H02 Employee Records](prompt/frontend-first-ui-completion-prompts.md#h02-employee-records) | P7 | `#/employee-records` | `hr.workspace` + `employee.read_private` |
| [H03 HR attendance](prompt/frontend-first-ui-completion-prompts.md#h03-hr-attendance) | P7 | `#/attendance-administration` | `hr.workspace` + `attendance.read_hr` |
| [H04 Employee lifecycle](prompt/frontend-first-ui-completion-prompts.md#h04-employee-lifecycle) | P7 | `#/employee-lifecycle` | `hr.workspace` + `employee.update_employment` |
| [H05 Leave policies](prompt/frontend-first-ui-completion-prompts.md#h05-leave-policies) | P7 | `#/leave-policies` | `hr.workspace` + `leave.policy.manage` |
| [H06 Leave adjustments](prompt/frontend-first-ui-completion-prompts.md#h06-leave-adjustments) | P7 | `#/leave-adjustments` | `hr.workspace` + `leave.adjust` |
| [H07 Holiday calendar](prompt/frontend-first-ui-completion-prompts.md#h07-holiday-calendar) | P7 | `#/holiday-administration` | `hr.workspace` + `holiday.manage` |
| [H08 Policies and acknowledgments](prompt/frontend-first-ui-completion-prompts.md#h08-policies-and-acknowledgments) | P7 | `#/policy-administration` | `hr.workspace` + `policy.publish` |
| [H09 HR requests](prompt/frontend-first-ui-completion-prompts.md#h09-hr-requests) | P7 | `#/people-requests` | `hr.workspace` + `hr.request.read` |
| [H10 HR reports](prompt/frontend-first-ui-completion-prompts.md#h10-hr-reports) | P7 | `#/people-reports` | `hr.workspace` + `hr.report.read` |

### Support Agent

| Card | Phase | Entry | Required access |
|---|---|---|---|
| [S00 Support dashboard](prompt/frontend-first-ui-completion-prompts.md#s00-support-dashboard) | P8 | `#/dashboard` | `support.workspace` for this workspace. Gate each widget by its target page |
| [S01 Queue inbox](prompt/frontend-first-ui-completion-prompts.md#s01-queue-inbox) | P8 | `#/queues` | `support.workspace` + `ticket.triage` |
| [S02 Assigned tickets](prompt/frontend-first-ui-completion-prompts.md#s02-assigned-tickets) | P8 | `#/assigned-tickets` | `support.workspace` + `ticket.assigned` |
| [S03 SLAs and escalations](prompt/frontend-first-ui-completion-prompts.md#s03-slas-and-escalations) | P8 | `#/escalations` | `support.workspace` + `ticket.escalate` |
| [S04 Knowledge base](prompt/frontend-first-ui-completion-prompts.md#s04-knowledge-base) | P8 | `#/knowledge-base` | `support.workspace` + `knowledge.read`. Edit preview also requires `knowledge.manage` |
| [S05 Queue analytics](prompt/frontend-first-ui-completion-prompts.md#s05-queue-analytics) | P8 | `#/queue-analytics` | `support.workspace` + `queue.report.read` |

### System Administrator

| Card | Phase | Entry | Required access |
|---|---|---|---|
| [A00 System Administrator dashboard](prompt/frontend-first-ui-completion-prompts.md#a00-system-administrator-dashboard) | P9 | `#/dashboard` | `admin.workspace` for this workspace. Gate each widget by its target page |
| [A01 Invitations and accounts](prompt/frontend-first-ui-completion-prompts.md#a01-invitations-and-accounts) | P9 | `#/accounts` | `admin.workspace` + `account.read`. Invite actions require `account.invite` and access changes require `account.deactivate` |
| [A02 Roles and permissions](prompt/frontend-first-ui-completion-prompts.md#a02-roles-and-permissions) | P9 | `#/roles-permissions` | `admin.workspace` + `role.assign` |
| [A03 Organization configuration](prompt/frontend-first-ui-completion-prompts.md#a03-organization-configuration) | P9 | `#/organization-configuration` | `admin.workspace` + `org.configure` |
| [A04 Feature flags](prompt/frontend-first-ui-completion-prompts.md#a04-feature-flags) | P9 | `#/feature-flags` | `admin.workspace` + `feature_flag.manage` |
| [A05 Integrations](prompt/frontend-first-ui-completion-prompts.md#a05-integrations) | P9 | `#/integrations` | `admin.workspace` + `integration.manage` |
| [A06 Security audit](prompt/frontend-first-ui-completion-prompts.md#a06-security-audit) | P9 | `#/security-audit` | `admin.workspace` + `audit.read_security` |
| [A07 System health](prompt/frontend-first-ui-completion-prompts.md#a07-system-health) | P9 | `#/system-health` | `admin.workspace` + `system.health` |
| [A08 Fallback leave review](prompt/frontend-first-ui-completion-prompts.md#a08-fallback-leave-review) | P9 | `#/fallback-leave-approvals` | `admin.workspace` + `leave.approve_fallback` |

## Protected foundation

- Keep [authentication](../client/src/hooks/auth.hooks.jsx), Supabase session events, `get_access_context`, the [shared resolver](../shared/authorization.js), [access helpers](../client/src/utils/access.js), [both guard levels](../client/src/components/ProtectedRoute/ProtectedRoute.jsx) and the [workspace selector](../client/src/hooks/workspace.hooks.js). Check the route before mounting content. Preserve denied, missing, failed-access, recovery and return-destination behavior.
- F02 retains the existing invited-session setup, password operation and acceptance check. Sending or resending invitations in A01, staff provisioning in H04, and changing roles in A02 are visual examples only. Possessing a permission allows a preview where applicable. It does not enable execution.
- Use separate existing authorized accounts for Employee, Manager, HR Administrator, Support Agent and System Administrator. Never broaden access, store credentials, impersonate a role or add a bypass. If an account is unavailable, mark that path unverified.
- Keep Supabase-managed storage and existing identity-bound navigation keys. Keep server, SQL, RLS, grants, service adapters, tests and deployment configuration intact. Use pnpm from the repository root. No new business endpoints, server changes, test rewrites, commits or deployment in this plan.
- Preserve the technical references in [RBAC](RBAC.md), [identity](identity-foundation.md), [permission glossary](permission-matrix-and-glossary.md) and [historical protection baseline](p1-protection-baseline.md). Reconcile discrepancies against the current registry and code. Earlier test results are historical.

## Deletion manifest

**No removals are authorized.** Keep the older preview asset and loader, simulation modules, business services, underlying handlers and tests available in source. Do not mount those paths in redesigned business views. Where a component fetches on mount, put the visual view behind the existing guard instead of rendering the active component under an overlay. Preserve old consumers during staged migration. Keep `docs/notes/` untouched and the [activity log](activity-log.md) append-only.

## Completion decision

Use the [completion checks](prompt/frontend-first-ui-completion-prompts.md#completion-checks) per implementation unit. Record failures separately from unverified cases. Inspect an allowed account and a denied route for every role. A successful build alone cannot establish coverage. A test expecting a retired business interaction needs a recorded conflict, never a weakened permission assertion or a reconnected operation.

## Decision changelog

| Date | Standing |
|---|---|
| 28 November 2026 | Retain the React SPA, hash routes, existing services and capability boundaries |
| 29 November 2026 | Earlier mock-access, role-switcher and local clock plans are historical |
| 20 December 2026 | Earlier read-only JSON, live business integrations and conditional cleanup plan superseded. Keep technical history and security evidence |
| 21 December 2026 | Two rounds finalized the redesign, static domain modules, interaction limits, separate accounts and P0–P12 sequence. P0 ends with documentation |
