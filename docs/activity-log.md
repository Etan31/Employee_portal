# Activity Log

Use this file as the only routine change record. Append a dated heading and 1–3
short bullets covering what changed, how it was fixed, and why it matters. Include
verification or blockers only when material. Skip no-change prompts, filler and
duplicate summaries. Do not create separate review, audit or completion Markdown
files unless explicitly requested. Existing entries remain historical.

---

## 2026-07-07 — Codebase audit against CLAUDE.md: findings + fixes

Analyzed the repo against CLAUDE.md, documented the mistakes found, and fixed them.

### Mistakes found & how they were fixed

| # | Mistake | Why it mattered | Fix |
|---|---------|-----------------|-----|
| 1 | `DashboardLayout.jsx` logged the user's email to the browser console every render; `auth.hooks.jsx` logged full profile data | PII leak to the browser console + violates "no console.log in production" | Deleted the PII/debug logs; added `client/src/utils/logger.js` (no-ops in prod) and routed remaining error logs through it |
| 2 | `console.*` scattered in `server/app.js`, `auth.middleware.js`, `index.js` | Same rule; unstructured logging | Added `server/utils/logger.js` (level-aware, no new dependency); routed all server logs through it |
| 3 | Userland `path` package (`^0.12.7`) in root `package.json` | Shadows Node's built-in `path`; unmaintained footgun; unused | Removed from dependencies |
| 4 | `package-lock.json` committed in a pnpm-only repo | Violates "always pnpm"; risks split lockfiles | `git rm --cached`, deleted, and gitignored `package-lock.json`/`yarn.lock` |
| 5 | Supabase admin client instantiated 3x on the server | DRY / single-client guidance; duplicated config | `auth.middleware.js` and `profiles.routes.js` now import the shared `utils/supabaseAdmin.js` |
| 6 | No startup env validation | Missing keys failed opaquely on first request | `server/env.js` now asserts `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_JWT_SECRET` and exits with a clear message |
| 7 | No security headers; unbounded request body | CLAUDE.md requires CSP/X-Frame-Options/HSTS and payload limits (DoS) | Added a no-dep `securityHeaders` middleware and a 1mb body limit in `server/app.js` |
| 8 | README was the default Vite template (and told you to `cd client`, which has no `package.json`) | Wrong setup instructions; no architecture/endpoint docs | Rewrote `README.md` with accurate stack, structure, env, run commands, and API table |

### Decisions

- Logging: chose a no-dependency logger seam over adding Pino/Winston (KISS + "no unnecessary
  deps"). The interface is small enough that Pino can drop in later without touching call sites.
- CSP: scoped to allow the SPA's Supabase REST + realtime websocket calls and PrimeReact inline
  styles, so the Render-served SPA keeps working.

### Verified as fine (no change needed)

- RLS is present (`supabase/rls-setup.sql`).
- `.env` is not tracked by git.
- Dev scripts (`scripts/*`) keep their `console.*` — they are tooling, not production code.

### Risks noted, left out of scope

- Express version mismatch: root `^5` vs `server/package.json` `^4`. The `app.get("/(.*)")`
  catch-all works under the server's Express 4 but would throw under Express 5 (path-to-regexp
  change). Revisit if the server is upgraded.
- `server/api/index.js` appears orphaned — Vercel uses the root `api/index.js`.
- Stray `.claude/worktrees/thirsty-swartz-0ff220/` leftover copy of the repo.

---

## 2026-07-07 — ESLint config: add Node env for the server

Follow-up to the audit. `eslint.config.js` linted every file as browser code and did not ignore
vendored tooling, so `server/*` reported `process is not defined` and thousands of errors came
from `.agents/skills/**`.

- Scoped the React/browser block to `client/**`.
- Added a Node block (`globals.node`, ESM) for `server/**`, `api/**`, and `*.config.js`, with
  `no-unused-vars` set to `{ argsIgnorePattern: '^_', ignoreRestSiblings: true }`.
- Ignored generated/vendored dirs: `client/dist`, `.agents`, `.claude`, `ds-bundle`,
  `.design-sync`, `.ds-sync`.
- Code touch-ups for a clean server lint: renamed the unused Express error-handler arg to
  `_next` (`server/app.js`), and attached `{ cause: error }` to the re-thrown token error
  (`server/middleware/auth.middleware.js`).

Result: `eslint server api eslint.config.js` passes with 0 problems. Remaining `pnpm run lint`
errors are all in `client/**` (project-wide unused `import React` under React 19, plus a couple
of hook/dead-code issues) — pre-existing and out of scope for this change.

---

## 2026-07-07 — Dynamic error/auth pages (400/401/403/404/500/502/503/504)

Built the error-page contract required by CLAUDE.md's "Error Pages & Status Codes" section
(nothing existed before this: no `ErrorBoundary`, `NotFound`, `AuthError`, or `ServerError`
anywhere in the repo).

New: `client/src/pages/ErrorPage/{ErrorPage.jsx,ErrorPage.css,errorContent.js}`,
`client/src/components/ErrorBoundary/ErrorBoundary.jsx`. Modified: `main.jsx` (wraps `App`
in the boundary, nested inside `AuthProvider` so the fallback can still call `useAuth()`),
`App.jsx` (routing rewire, see below). Full contract record filled into CLAUDE.md itself
next to the template it was implementing.

"Dynamic, reacts to user activity" is concrete, not decorative: quick-links on 404/403 are
built from `filterNavItemsByRole`, so two different roles see different recovery links; 404
shows the actual attempted hash; a `sessionStorage` key remembers the last valid route so
"go back" survives a hard reload landing directly on a broken link.

Two real bugs fixed in `App.jsx` (a hand-rolled hash router, no react-router) while wiring
this in — found by a research pass before writing any code, not by inspection after:

1. **False 404 → mislabeled stub.** An unknown hash previously fell through to
   `<PageStub title={activeItem.label}/>`, where `activeItem` silently defaulted to the
   first permitted nav item (Dashboard) — a broken link rendered as a wrongly-titled
   "Dashboard — coming soon" instead of an actual not-found page. Fixed by looking up the
   requested route against the full (unfiltered) `NAV_ITEMS` list first.
2. **403 would have been dead code as first scoped.** The initial design gated the 403
   check on the role-*filtered* nav list — but that list has already dropped anything the
   role can't see, so the item found there can never fail a role check, and a truly
   restricted route would fall through to the *filtered* list's first item, indistinguishable
   from the 404 case. A second-pass review agent caught this before implementation. Fixed
   by checking membership in the filtered list against a lookup in the *unfiltered* list.
   No nav item sets `allowedRoles` today, so this is real, correct, but currently inert
   infrastructure — it activates the moment one does, without touching `App.jsx` again.

Also replaced a silent `location.hash = "#/login"` redirect (user saw nothing) with an
explicit standalone `<AuthError code={401}/>` screen, per CLAUDE.md's literal example
(`if (!session) return <AuthError code={401} />`).

**Decisions:** global co-located CSS (not CSS Modules) and CSS-only `@keyframes` stagger
(not framer-motion/motion) — both because they're the project's actual existing convention
(confirmed by search, not assumed) and CLAUDE.md's own "no unnecessary deps" rule. Detail
and reasoning recorded in CLAUDE.md's Error Pages section directly.

**Verified:** `pnpm run lint` and `pnpm run build` (see below). Visual/interaction
verification (staggered entrance, reduced-motion, role-based quick-link differences) needs
manual browser confirmation — no browser-automation tool was available in this session for
this stack.

---

## 2026-10-15 — RBAC and role workspaces

- Added database-backed permissions, multiple role assignments and guarded routes for Employee, Manager, HR Administrator, Support Agent and Admin.
- Login waits for verified access, selects a permitted workspace and denies inactive/unassigned accounts. Hidden routes use the same checks.
- Added admin account listings, audited role assignment and security audit screens; protected the last active role administrator.
- Restricted profile edits to personal fields and removed implicit admin/private-profile access. Added the RBAC migration and [setup instructions](./RBAC.md).
- Other workspace modules have protected placeholder routes; their business workflows remain unavailable.
- Verified: 10 PostgreSQL/RLS and API tests, 7 mocked browser scenarios, targeted lint and production build. Live Supabase migration is not applied.
- Updated Impeccable to v4.5.2 as requested.

## 2026-10-15 — RBAC migration compatibility fix

- Updated `006_rbac.sql` to accept an existing role-code column and constraints, preserve populated codes, and fill missing codes.
- Verified 12 tests, including the supplied five role names, pre-existing codes and replacement of a legacy recursive policy. Live database unchanged.

## 2026-10-15 — RBAC migration retry support

- Reuse compatible RBAC tables/indexes and replace existing migration functions/trigger on retry; reject incompatible column definitions.
- Preserve existing assignments, revoked grants and audit history. Default grants/backfill run only for newly created assignment tables.
- Verified 15 tests, including existing permissions and repeated full migration runs. Live database unchanged.

## 2026-10-15 — Existing RBAC schema conversion

- Extended `006_rbac.sql` to backfill `role_permissions.permission_code` from existing permission UUIDs and rename `user_roles.assigned_by`/`assigned_at`, preserving assignment data.
- Added preflight checks for orphaned or conflicting grants, duplicate role assignments, and incompatible constraints. Supabase was not connected; live data counts must be checked before applying.

## 2026-10-15 — RBAC initialization and compatibility hardening

- Replaced table-existence bootstrap checks with private one-time migration markers: seed standard grants only if the table is initially empty, and import each missing legacy profile assignment once. Retries preserve later removals.
- Reconciled `user_roles.granted_by` to `auth.users`, made `is_admin()` check `role.assign`, validated required identity columns, and limited direct profile SELECT to non-sensitive fields; adjusted the profile update API selection.
- Documented the intentional identity-policy reset and added coverage for empty existing RBAC tables, partial assignment backfill, FK conversion and retry behavior.
- Verified `pnpm run test:rbac` (16 tests). Live Supabase was not connected.

## 2026-10-15 — Role-specific login authorization

- Reviewed the implemented 006 SQL and database export; HR and Support assignments had no role permissions. Added `007_hr_support_authorization.sql` to grant their employee/workspace access once without resetting other roles or assignments.
- Added shared client/API access-response validation and required workspace plus action permissions on child routes.
- Verified login destinations and cross-role denials using sanitized exported grants: 20 database/API tests, 7 browser scenarios, targeted lint and production build. Apply 007 in Supabase to enable the missing HR/Support access; unfinished modules remain placeholders.

## 2026-10-15 — Protected route wrapper and shared dashboard URL

- Added `ProtectedRoute` to check the authenticated session, roles and permissions before mounting protected pages; denied access returns 403.
- All roles now enter through `#/dashboard`. Replaced role-directory URLs with feature URLs and added permission-checked workspace switching on the dashboard.
- Workspace preferences persist across reloads and clear on account changes. API/database authorization remains enforced; no SQL changes required.
- Verified 22 policy/database tests, 10 browser scenarios, targeted lint and production build.

## 2026-10-15 — Identity foundation and invitation lifecycle

- Assessed the blueprint and current implementation: RBAC existed, but Phase 1 lacked company/staff records, reporting scopes, real directory/profile data and managed onboarding/offboarding.
- Added migration `008_identity_foundation.sql`: companies, departments, employees, separate private records, invitations, protected lifecycle audit and identity synchronization jobs. Existing assignments/activity are preserved; company defaults to Nexus / Asia/Manila pending operational confirmation.
- Added HR staff creation, department setup, manager transfers and account requests; administrator invitation delivery/reconciliation; verified invitation acceptance; audited suspension, restoration and deactivation. Effective role dates are enforced and cross-company role/account access is denied.
- Connected directory, staff search, profile, team roster and organization views to protected records. Removed sample private profile details and the mood widget. Preserved five additive personas; private HR access is not implied by system administration.
- Added a retryable single-worker Auth ban synchronization command. Immediate app eligibility remains database-controlled even with existing JWTs or an Auth outage.
- Verified 32 database/API/service tests, 10 existing RBAC browser scenarios, 4 new identity browser scenarios, targeted lint and production build. Browser tests mock network delivery; no actual invitation email was sent.
- Deployment remains pending: apply 008 after 006/007, disable public signups, configure SMTP/redirects, schedule the identity worker and verify real acceptance in staging. No live database was changed. See [identity foundation](./identity-foundation.md) and [foundation assessment](./foundation-plan.md).
- Next: verify the Phase 1 deployment gate before Phase 2 attendance. Later business modules remain prototypes/placeholders; support queue scopes and task reassignment belong to their workflow phases.

## 2026-11-27 — Phase 0 artifacts and permission gap migration

- Added `docs/permission-matrix-and-glossary.md`: domain glossary, capability registry, default role grants, navigation map, scope rules, security test grid, data ownership and explicit deny examples. Reconciled against migrations 006/007/008 instead of the blueprint prose.
- Added `docs/attendance-leave-slice-contract.md`: locked decisions for the first vertical slice (hours-based leave, fixed 8-hour shifts, Asia/Manila, approved leave blocks clock-in, 1-year retention, system-admin fallback approver), data model, state machines, API/RPC contracts, RLS intents, audit events and acceptance grid.
- Added `supabase/migrations/009_permission_gaps.sql`: `notification.read`, `knowledge.read`, `feature_flag.manage`, `attendance.read_hr`. Grants are applied once behind a migration marker; retries do not restore revoked grants. Feature-flag access is preserved from any role that already held `system.configure`.
- Wired the nav registry to the new codes: Knowledge Base uses `knowledge.read` (edit still needs `knowledge.manage`), Feature Flags uses `feature_flag.manage`, and HR has an Attendance module gated by `attendance.read_hr`.
- Added `tests/permission-gaps.test.mjs` for grant breadth, idempotency and revocation preservation. Verified `pnpm test:rbac` (32 tests), the new test file (2 tests) and `pnpm build`. `pnpm lint` still reports pre-existing unused-React and react-refresh errors in `Icon.jsx`, `appData.hooks.jsx` and `PageStub.jsx`; no new lint errors came from this change.
- Next: apply 009 in Supabase, then implement the attendance/leave schema + RLS + RPCs from the slice contract. No live database was changed.

## 2026-11-28 — Attendance/leave slice backend

- Added `supabase/migrations/010_attendance_leave.sql`: shifts, employee shift assignments, attendance events, missed-punch corrections, leave types/policies/ledger/requests/days/attachments/events, company holidays, RLS policies and the RPCs described in the slice contract.
- Attendance RPCs: `clock_attendance`, `my_attendance`, `team_attendance`, `request_attendance_correction`, `review_attendance_correction`. Night-shift business dates are resolved from the employee's assigned shift; approved leave blocks clock-in for the covered time.
- Leave RPCs: `leave_catalog`, `my_leave_balances`, `employee_leave_balances`, `my_leave_requests`, `pending_leave_approvals`, `staff_leave_requests`, `team_leave_calendar`, `create_leave_request`, `decide_leave_request`, `cancel_leave_request`, `adjust_leave_balance`, `add_leave_attachment`.
- HR configuration RPCs: `save_shift`, `assign_shift`, `save_leave_type`, `save_leave_policy`, `save_holiday`, `set_fallback_leave_approver`.
- Added `leave.approve_fallback` for the configured fallback approver. It only works on requests routed to that person; admins retain no automatic company-wide leave visibility.
- Leave is counted in hours. Paid leave is balance-limited, including pending requests; unpaid leave is allowed without a balance. Half-days are stored as hours. Weekends and company holidays are excluded from the working-day loop.
- Approved leave blocks clock-in. Approval writes a negative ledger entry; cancellation restores paid balances. Every mutation writes `staff_audit` and the relevant notification.
- Seeded leave types (`annual`, `sick`, `bereavement`, `maternity`, `paternity`, `lwop`), policies, a one-time fallback approver and opening paid balances for active employees. Seeds are marked so retries do not duplicate credits.
- Added `tests/attendance-leave.test.mjs` covering clock-in/out, duplicate punches, approved-leave blocking, hourly and half-day math, overlap rejection, insufficient balance, unpaid leave, manager approval, fallback approval, self-approval denial, direct-write denial, RLS scope and manager team calendar.
- Updated `docs/permission-matrix-and-glossary.md`, `docs/attendance-leave-slice-contract.md`, `docs/RBAC.md`, `docs/identity-foundation.md` and `supabase/SETUP.md` for migration 010 and the new capability.
- Not done yet: wire the Employee/Manager/HR screens to the RPCs, create the attachments storage bucket, schedule the 1-year retention job, and apply 009/010 in Supabase. No live database was changed.

## 2026-11-29 — Frontend-first role UI specification

- Added `docs/frontend-role-ui-spec.md`: page-by-page UI requirements for all five base roles, shared and workspace page inventories, capability-to-control rules, mock access model, component inventory, and cards F0–F7. This is documentation only; no UI code was changed.
- User decisions: all five roles in scope; "admin" means System Administrator; written spec first; mock capabilities + developer role switcher; dense light corporate console; sidebar + topbar + workspace switcher; reuse sample fixtures with a visible demo label; keep React/Vite/hash routing/no Tailwind/no global state.
- The new spec supersedes the current visual direction in `PRODUCT.md` and `DESIGN.md` for this phase only. Permission contracts in `docs/permission-matrix-and-glossary.md`, `docs/RBAC.md` and migrations 006–010 are unchanged.
- Decision changelog entries added to `docs/execution-roadmap.md`. Clock in/out is client-side only in this phase; no RPCs, persistence, migrations or animations.
- Flagged for confirmation: whether HR keeps `queue.report.read` from migration 007, whether `#/my-dashboard` stays an alias, and how the fallback approver is labeled without a live lookup.
- Next: card F0 (shell, demo access and design tokens). No database or UI changes in this entry.

## 2026-11-29 — F0 shell, demo access and design tokens

- Ran `ui-ux-pro-max --design-system` for the corporate dense console and persisted tokens to `design-system/nexus-employee-portal/` (`MASTER.md`, `tokens.json`, `tokens.css`). Direction: dense light console, Fira Code/Fira Sans, blue primary with amber accent, 8/10 density, 1/10 motion.
- Added `client/src/data/demoAccess.js` with capability sets for all six demo roles (Employee, Manager, HR Admin, Support Agent, System Admin, Multi-role), mirroring `docs/permission-matrix-and-glossary.md` §3.
- Wired demo access through `useAuth()` in dev mode only: `nx:demoRole` in `sessionStorage` switches the mock capability set without Supabase; a developer role switcher was added to the sidebar. Live auth remains the default.
- Rebuilt the shell in `DashboardLayout.jsx/.css`: light dense sidebar, workspace switcher, topbar/header styling, and shared component primitives in `client/src/components/SharedUI.jsx` (`DemoBanner`, `PageHeader`, `MetricCard`, `StatusBadge`, `EmptyState`, `DetailPanel`, `FilterBar`, `DataTable`, `FormField`, `ConfirmDialog`, `WorkspaceSwitcher`, `RoleSwitcher`).
- Imported the generated tokens and Google Fonts; no page bodies were redesigned and no backend calls, persistence, migrations or animations were added.
- Verified `pnpm build` and `pnpm test:rbac` (35/35). `pnpm lint` reports no new errors on the changed files.
- Next: F1 shared employee pages.

## 2026-12-05 - F7 frontend freeze verification

- Scope: role-by-role frontend surface verification before backend wiring (no new pages/permissions/backend/animation).
- Build: pnpm build passes.
- RBAC browser: 
ode tests/rbac.browser.mjs passes (admin/hr/manager/support/employee, returnTo, multirole, denied route, failed profile load).
- Route access (from demo capability sets + nav/route gating):
  - Employee (11): #/dashboard, #/my-dashboard, #/task-box, #/profile, #/time-management, #/employees, #/calendar, #/hr-policies, #/helpdesk, #/org-view, #/settings. Denied check: #/accounts (403/blocked).
  - Manager (17): Employee routes + #/team, #/team-calendar, #/leave-approvals, #/attendance-exceptions, #/team-tasks, #/team-reports. Denied: #/accounts.
  - HR (20): Employee routes + #/people-administration, #/employee-records, #/employee-lifecycle, #/leave-policies, #/leave-adjustments, #/holiday-administration, #/policy-administration, #/people-requests, #/people-reports. Denied: #/accounts.
  - Support (16): Employee routes + #/queues, #/assigned-tickets, #/escalations, #/knowledge-base, #/queue-analytics. Denied: #/accounts.
  - System Admin (19): Employee routes + #/accounts, #/roles-permissions, #/organization-configuration, #/feature-flags, #/integrations, #/security-audit, #/system-health, #/fallback-leave-approvals. Denied: #/people-administration.
  - Multi-role (26): HR + Manager union (no admin/support-only routes). Denied: #/accounts.
- Capability/button checks: Knowledge Base "Edit article" renders only with knowledge.manage; admin fallback inbox gated by leave.approve_fallback; manager approvals gated by leave.approve; no self-approval controls; admin/HR/manager/support workspaces hidden without workspace capability; Support tickets use ticket vocabulary and urgent/high/normal priority text.
- Sample data labels: DemoBanner present on shared pages, manager/HR/support/admin pages, and workspace admin components (accounts/roles/audit). Notification panel includes demo banner (F1).
- UI checks (static): added global :focus-visible outline, min-height: 44px for buttons, and .nx-data-table-wrap { overflow-x:auto; max-width:100% } in client/src/styles/global.css for keyboard focus/touch target/table overflow baseline. No horizontal-scroll-intended layouts added; tables use wrapped container.
- Residual/open (not F7 scope): real backend/RPC wiring, real authz enforcement beyond UI, visual contrast audit on every token combination, full manual keyboard walkthrough per screen, and mobile device QA.

## 2026-12-06 - P0 baseline control inventory and terminology lock

- Added `docs/ui-control-inventory.md`: 200 route-level control rows covering all 40 nav routes (11 shared + 29 workspace modules), global shell controls, and the two non-nav auth routes. One data mode (WIRE/VERIFY/PARTIAL/PLANNED) per control, with backing source, permission, and notes.
- Locked canonical terms: Leave request, Attendance correction, Task, Ticket, Policy. Removed "time off" strings from Time Management and the Helpdesk FAQ; aligned correction labels to "Attendance correction".
- Removed `DemoBanner` from the real-backed pages: Profile, Employees, Org View, Accounts, Roles & Permissions, Security Audit. No page now claims to be "not connected to a backend".
- `DemoBanner` now takes `mode` and a page-specific `note`; every remaining sample page (and the notification panel, and `PageStub`) renders a short "Data mode" note naming what is sample and what is not saved.
- No routes, permissions, data wiring, schema, or styling changed. Build: `pnpm build` passes.
- Next: P1 shared API layer and async action primitives.

## 2026-12-07 - F03 shared demo state and contracts

- Added a canonical fictional entity graph for employees/private details/departments, attendance events/corrections, leave requests/types/ledger, holidays, Support tickets/messages, tasks, policies/acknowledgments, notifications, and change history. IDs and relationships are validated; leave quantities use hours and statuses/priorities use normalized vocabularies.
- Added pure scoped selectors and atomic reasoned operations. Manager work edits use current direct reports; HR uses explicit department scope; System Administration stays distinct. Leave resolves the manager or designated fallback, usage/cancellation update the ledger once, attendance corrections retain original punches, and requester views exclude internal Support notes/history.
- Demo provider subscribes to the shared tab snapshot and reconstructs it after persona remount/refresh. Existing reset restores every entity. Compatible F02 tasks/leave migrate atomically; unmappable/corrupt records retain their saved bytes and request explicit reset.
- Preserved the live provider/service integrations. Existing task/leave callbacks use compatibility adapters; task selection follows the returned canonical ID and demo person options are fictional/scoped. Failed submissions retain drafts and focus a visible error; unsupported attachment/recipient inputs are rejected explicitly. Time Management's demo banner distinguishes shared leave from remaining page-local sample controls.
- Added `docs/demo-state-contract.md` with entity shapes, operations, scopes, consumption examples, migration behavior, and deferred production requirements. Subsequent page cards still own fixture replacement, page history/summary displays and full interaction states; no complete cross-role page flow is claimed before Q01.
- Verification: `pnpm build` passed (158 modules; existing mixed-import/plugin-timing warnings). `pnpm exec node --test tests/demo-contracts.test.mjs tests/demo-session.test.mjs` passed 25/25; the targeted protected-route/exported-authorization checks passed 6/6. Targeted ESLint and `git diff --check` passed.
- Browser verification: `pnpm exec node tests/demo-contracts.browser.mjs` passed mounted subscription updates, validation draft/focus retention, refresh/persona persistence, shared leave operation effects, reset and zero live-service calls. `pnpm exec node tests/demo-boundary.browser.mjs` passed the existing F02 route/isolation/reset checks, mocked live-session restoration and production demo exclusion. These are local mocked checks, not deployed backend verification. Reviewed TaskBox captures at 1440px and 390px; no page redesign or full-page accessibility certification is claimed.
- No new dependencies, backend/API integration, schema/migration, deployment, live grants, real email/upload/integration/health operations, or commits.

## 2026-12-09 - F04 shell, shared controls, and demo visibility

- Used Graphify to map the shell, shared controls, repository architecture, and dependency relationships. Its indexed commit was behind HEAD; current files and the required product/design/permission/control documents governed implementation. Applied installed ui-ux-pro-max and Impeccable guidance to preserve the established dense Nexus console.
- Synchronized sidebar/dashboard workspace selection through a subscribed tab preference, including permitted direct feature links. Added capability-filtered workspace tools and search over all permitted registered destinations. System Administration and HR Administration remain separate.
- Demo search reads canonical fictional work-safe employees, reflects shared employment changes, and opens stable-ID work-detail panels. Private fields and demo email actions stay out. Live search keeps the existing directory adapter with loading/error/retry/empty feedback and retained query text.
- Kept mode visible in the fixed header, sidebar, persistent persona/session section, and non-dismissible sample notices. Persona-scoped demo notification reads persist through refresh and switching; live notification samples remain explicitly labeled with visible load-failure recovery. Account menus, notifications, settings, and search obey current capabilities.
- Completed keyboard/focus handling for menus, combobox results, the responsive drawer, shared table details, native modal panels, and confirmations. Nested cancellation closes only the top dialog; rejected callbacks preserve surrounding drafts. Consolidated duplicated shell/shared CSS into token-based rules without adding motion or changing page-owned workflow implementations.
- Verification: pnpm build (160 modules; existing mixed-import/plugin-timing warnings), targeted ESLint, git diff --check, and 31 demo/authorization unit tests pass. F04 shell browser checks and existing F02/F03/RBAC browser regressions pass using fictional data and intercepted service fixtures. Reviewed desktop/phone/drawer/person-panel/reset-dialog renders; F04 checks include widths 1440/900/560/390/320. No deployed backend verification or complete cross-role page flow is claimed.
- Details and deferred backend/page requirements: docs/f04-shell-completion.md. Peer-page mutations, entity-specific notification handoffs, and S06 directory selection remain with their owning cards; Q01 verifies completed cross-role UI flows.
- No new dependencies, backend/API integration, schema/migration, deployment, live grant changes, real email/upload/integration/health operations, or commits.

## 2026-12-10 - M01 Team Overview

- Connected the fictional manager roster, search, work details and reasoned job title, department and reporting-line edits to the shared tab-session demo store. Current direct-report scope is enforced by the existing operation; self-management and reporting cycles are rejected. Employment history shows the actor, changed work fields and reason while the person remains in scope. A transfer immediately removes the person from the old manager's roster and records its history for the new authorized scope.
- Preserved the existing live Team Overview behavior. Added validation, draft retention, unsaved-change confirmation, success and empty feedback, and keyboard-accessible details using existing shared controls. No private employee fields are shown.
- Verification: `pnpm build`, targeted ESLint, 23 demo-contract, organization and route tests, and `tests/team-overview.browser.mjs` passed. The browser check covers mobile-width search, validation/focus, persistence, history, transfer and no live-service calls. These checks do not certify complete cross-role UI flows; Q01 owns those checks.
- Deferred production requirements: employment and reporting-line changes require separately authorized server-side scope, existence and cycle validation, durable audit history, and a production mutation contract. Demo authorization and tab-session storage are not backend security or persistence.
- Follow-up: redesigned the shared detail-panel shell and the manager employee details around live selected-record fields and change history, with responsive layout and clearer form controls. Existing dialog behavior and scoped demo operations remain in place.
- Redesigned Team Overview with scope-derived report and department counts, a searchable roster, clearer employee identity and result counts, and responsive layout. The live sample view retains its existing source and actions. Verified the build, targeted ESLint, and Team Overview browser flow at phone and desktop widths.
- Fixed document overflow from the roster's visually hidden table labels by containing them within the table scroller; mobile browser checks now verify the app viewport stays fixed while its content remains scrollable.

## 2026-12-20 — P0 frontend planning and prompt helper

- Replaced the active roadmap and current-state inventory. The [prompt guide](prompt/README.md) requires at least five clarifying questions when planning or replanning and one approved flow per execution session.
- Mapped all 40 registered URLs to the approved scope and linked 46 flow cards. Five guarded tools stay unavailable. Preserved the monolith and RPC-first history and marked all three F0 choices superseded.
- Recorded the Employee-only preview account, public-safe static JSON proposal, disabled submissions, limited employment summaries, existing HR staff form and evidence-based reports. No account, asset or application change was made.
- Kept all 23 existing test files in the protection list. Incompatible security or isolation checks block future removals. Preserved all files, including the entire notes directory.
- Disabled only the unconditional Design deep pass Stop entry in the project hook configuration. The existing PostToolUse entry is unchanged.
- Reviewed documentation links, IDs, route coverage, JSON syntax and hook configuration. No build, application test, browser run, deletion or commit. Stopped after P0 for review.

## 2026-12-20 — P2 read-only preview asset and loader

- Added a public fictional JSON snapshot, version and record validation, and a read-only hook in the existing app-data context. The hook waits for an authorized live route, supports retry and cancels stale requests when identity or access changes.
- Preserved existing page data and simulation consumers for their later cards. No page has been migrated to the new hook yet. The data is publicly accessible and cannot provide authorization.
- Verification: pnpm build passed, with the existing mixed-import and plugin-timing warnings. pnpm test:rbac passed 62 checks, pnpm test:rbac:browser passed, and targeted ESLint passed. The production preview served the snapshot to a browser as JSON. Manual loader checks accepted the asset, rejected an HTML fallback and an invalid record, and confirmed frozen data.
- pnpm test:identity:browser failed at the existing HR lifecycle mismatch. The test expects Add staff member at #/employee-lifecycle while the current route renders the sample board. Reconnecting the existing staff form remains H04. The new hook has no page consumer yet, so its loading and retry UI remain unverified in a real page.

## 2026-12-20 — F01 sign-in review blocked

- Reviewed the existing Supabase password sign-in, access resolution, route guards, return destination, refresh and logout recovery. No application code was changed. Persona entry remains because the required P1 clearance is not recorded and `tests/demo-boundary.browser.mjs` explicitly exercises that entry and isolation; removing it would conflict with retained coverage.
- `pnpm build`, `pnpm test:rbac` (62 checks), `pnpm test:rbac:browser`, and `pnpm exec node tests/shell.browser.mjs` passed. The intercepted-auth browser checks exercised the permitted Settings return, denied Accounts return and failed logout recovery; they do not verify a deployed Supabase session.
- `pnpm test:identity:browser` still fails because Add staff member is absent at the HR lifecycle route. `pnpm exec node tests/demo-boundary.browser.mjs` fails earlier than its entry assertion because Edit display name is absent on the demo profile. These checks and persona removal remain open; no security assertions were changed. Live credentials, a deployed session, and a full manual keyboard and narrow-screen login walkthrough were not verified.

## 2026-12-20 — P1 protection baseline

- Added `docs/p1-protection-baseline.md` and linked it from the roadmap. Traced live authorization checks, simulation unit imports, browser-injected role/session keys, dynamic imports, entry and switching paths, retained-client isolation, production exclusion and mixed shell assertions. Identified which proposed removals conflict with retained checks and which real boundaries must survive.
- Reused the current checkout's passing build, 62-test RBAC suite, RBAC browser and shell browser results. Individually ran the remaining standalone browser checks: demo-contracts, HR directory, HR records, profile and team overview passed; employee directory failed the 400px-high dialog assertion. Identity remains blocked at Add staff member; demo-boundary remains blocked at Edit display name, before its later security assertions. Browser checks use intercepted services; no deployed account was tested.
- P1 records the conflicts; it does not clear persona entry or any simulation module for removal. No tests or application files were changed.

## 2026-12-20 — F01 login entry removal

- Following explicit authorization to retire obsolete display-name and login-entry behavior checks, removed the login page's development persona entry and its unused styling. The existing demo sidebar and stored role remain for later cards; this does not claim all entry paths now use live Auth.
- Updated the retained demo-boundary browser setup to seed the existing role in a fresh session. Kept the exit and role-clear check, task reset checks, direct service denials, no-live-network and live-storage assertions, retained Auth client isolation, focus refresh, live-session restoration without logout, and production exclusion. The updated suite passed before and after the login change.
- `pnpm build`, `pnpm test:rbac` (62 tests), `pnpm test:rbac:browser`, and `pnpm exec node tests/shell.browser.mjs` passed. A local intercepted-auth browser check confirmed the login form and email assistance, invalid-credential retry, absence of the demo entry, and no horizontal overflow at 390px. `pnpm test:identity:browser` still fails at the previously documented missing Add staff member control. No deployed Supabase account or full manual keyboard walkthrough was verified.

## 2026-12-21 — Frontend redesign plan finalized

- Recorded both clarification rounds in the [P0–P12 roadmap](execution-roadmap.md), [interface rules](frontend-role-ui-spec.md), [current control inventory](ui-control-inventory.md), product and design briefs, and [implementation prompts](prompt/frontend-first-ui-completion-prompts.md). The new P1 audit will establish a fresh baseline. The 20 December results remain historical.
- The owner confirmed F01–F03 are implemented. Preserve existing account setup, authentication, authorization and navigation. Keep business code in source and disconnect it from the redesigned views. F04, F05 and Settings are visual only. Use shared fictional frontend modules with subtle sample labels.
- Establish the Employee Dashboard first, then extract the design system and apply it to the shell and all five workspaces. Use Lucide and Chart.js during implementation. Separate existing authorized accounts will be needed for role reviews.
- Checked all 40 registered URLs against the current route registry, all 46 original card IDs plus four dashboard briefs, twelve fields per card, local links and card source paths. P0 changed Markdown only. No application build, security suite, browser run, live account review or dependency installation was performed.

## 2026-12-21 — P4 F05 notifications

- Replaced mutable notifications with permission-gated static examples, disabled mark-all and guarded Settings navigation. Compact spacing and highlighted read rows improve scanning; active controls remain 44 px.
- Earlier checks passed: build, targeted lint, 62 RBAC tests, RBAC/identity browser and demo-boundary. Mocked grant, viewport, focus, zoom, touch and isolation checks passed; the panel issued no business calls or storage access.
- Open: the legacy shell suite fails on F04's removed search combobox. The app-data provider still initializes older pages. Real accounts, physical devices, screen-reader speech and native zoom remain unverified.

## 2026-12-21 — P2 dashboard review consolidated

- Established a read-only Employee Dashboard with shared attendance, leave and task examples, permission-gated details and an accessible chart table, providing the reference for shared components.
- Earlier build, lint, RBAC, identity and demo-boundary/contracts checks passed. Mocked responsive, keyboard and isolation checks passed; the shell suite failed on its legacy mode-label assertion. Real accounts, screen-reader speech and zoom were unverified.

## 2026-12-21 — P4 F04 search review consolidated

- Replaced live search with a read-only sample disclosure using real route and directory grants. Preserved the legacy source while disconnecting directory requests, query processing and result actions.
- Earlier build, lint, RBAC, identity and demo-boundary checks passed, plus mocked grant, responsive, focus and isolation checks. The legacy shell suite fails on the removed editable combobox; real-account and assistive-technology coverage remains unverified.

## 2026-12-21 — Concise activity logging

- Consolidated three standalone review reports into this log and updated reusable prompts to record significant changes here only. Short entries cover the change, fix and impact, keeping routine reports out of the changes list.

## 2026-12-22 — P5 E02 My profile

- Separated real account context from a labeled fictional work profile, HR guidance, contact details and a read-only edit dialog. Preserved the original profile and CSS in disconnected legacy files; the new view uses shared people facts and preview primitives without staff lookup, uploads, writes or business storage.
- Build, lint, 62 RBAC tests, RBAC/identity browser and demo-boundary passed. Intercepted employee, profile-only, denied and revoked-grant checks covered responsive layouts, keyboard/focus, emulated touch, CSS zoom, reduced motion, exceptional states and isolation; dialog centering and field alignment were corrected.
- Retained conflicts: profile browser fails at its legacy live-title locator; shell browser expects F04's removed combobox. Identity's first navigation timed out before a passing rerun. Real accounts, native zoom, physical touch and screen-reader speech remain unverified; the app-level provider still serves unmigrated pages. Stopped after E02.

## 2026-12-22 — E02 profile tabs

- Organized My Profile into Work & personal, Emergency contacts and Documents tabs beneath the account and sample profile summary. Added fictional personal details, two emergency contacts and five document records with fixed detail previews; editing, saving, uploads and downloads remain inactive.
- Added arrow/Home/End navigation, roving focus and sticky tabs. Responsive checks caught and corrected cramped count badges at 320 px. Intercepted desktop/tablet/phone, short-window, CSS zoom, touch, exceptional-state, dialog-focus and grant checks found no business traffic or storage access.
- Build, lint, 62 RBAC tests and RBAC/identity browser suites passed. Retained profile and shell suites still fail on their legacy title locator and removed search combobox; no tests changed. Real-account, native zoom, physical-device and screen-reader speech evidence remains unavailable.
