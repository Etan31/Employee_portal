# Nexus frontend completion and redesign

**Final direction · 21 December 2026 · P0 documentation only.** Both clarification rounds are complete. The owner reports F01–F03 implemented. Preserve those flows. P1–P12 are planned work. No application changes, package installation, deployment, cleanup or account changes belong to P0.

[Sequence](#execution-order) · [Route and prompt index](#flow-inventory) · [Interaction rules](frontend-role-ui-spec.md#interaction-contract) · [Current behavior](ui-control-inventory.md) · [How to use a prompt](prompt/README.md)

## Scope

Deliver five role-specific dashboards, every registered page and its applicable secondary views. Preserve the Nexus name, logo and primary colors. Begin with the Employee Dashboard, establish the shared system from it, then apply the design across the portal. Use Lucide icons, Chart.js, subtle motion, and desktop, tablet and mobile layouts.

**The final decision on existing features is to keep the implementation and disconnect business operations from redesigned screens.** Preserve authentication, existing invitation acceptance, access resolution, authorization and navigation. Business screens display labeled, static fictional content from shared frontend modules. They may change the visible panel or dialog. They cannot query, edit, calculate transactions, validate drafts or persist anything.

This replaces the previous live identity pages, public JSON loader, working filters, local preferences, simulated actions, placeholder pages and conditional deletion plan. Existing code can still exhibit those behaviors until its phase is implemented. This document describes a target.

## Execution order

Work on one named card or shared task per session. The order determines dependencies. For the exact instructions use the [phase prompts](prompt/frontend-first-ui-completion-prompts.md#phase-prompts) and the [page index](#flow-inventory). Stop after the requested unit and record its evidence.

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
