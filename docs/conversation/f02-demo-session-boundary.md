# F02 — Isolated demo personas and session boundary

Implemented on 2026-12-07. This record describes the F02 foundation; it does not certify complete cross-role workflows.

## Entry and lifetime

Run `pnpm dev`. The sign-in page has a clearly labeled development demo entry, and the authenticated shell retains its demo persona selector. Demo requires both Vite's `DEV` flag and `MODE === 'development'`. A normal production build ignores a saved demo role and hides demo entry controls, including when the root `.env` sets `NODE_ENV=development`. No environment or deployment configuration was changed.

`nx:demoRole` stores the selected persona. `nx:demoSession:v1` stores a versioned fictional snapshot in `sessionStorage`, shared across persona switches and refreshes in the same tab. It is not written to localStorage or a server. Lifetime follows the browser's tab-session storage semantics; browser session restoration can restore sessionStorage. A fresh independent tab starts without a demo selection or changes. No unload handler clears data on refresh.

The persistent demo notice identifies the active fictional employee and provides Reset demo and Exit demo. Reset requires an inline confirmation, restores all F02 seeds, retains the selected persona, announces success and returns focus to the reset button. Exiting demo restores live authentication using its existing session; it does not sign out or alter the live account. Re-entering demo in the same tab retains its snapshot until reset or the tab session ends.

Corrupt or incompatible snapshots produce an explicit recovery view with reset and live-sign-in actions. Storage failures are reported instead of claiming a successful save. Failed display-name validation retains the entered fields.

## Fictional identity contract

`client/src/data/demoPersonas.js` seeds six employees, matching the five base roles and Manager + HR multi-role preview. Each has a stable `demo-emp-*` employee ID and a separate `demo-user-*` auth-preview ID. All addresses use the reserved `.invalid` domain.

Maya Solis reports to Leon Vale. Leon, Iris Reed and Noah Finch report to Rowan Lake. Ada Moss is the designated fallback approver. These are fictional reporting relationships; role permissions remain separate from job titles and departments. Multi-role access includes Manager and HR roles. System Administration does not gain HR Administration capabilities. The demo HR capability set now includes the documented `attendance.read_hr` permission; no live grant changed.

Display profiles remain separate from employment names, consistent with live behavior. F02 saves display-name edits, persona-scoped existing provider records (tasks, leave requests and notifications), and demo Settings preferences. The existing provider interface is preserved. Its demo lists start empty and accept existing page operations; live fixture initialization is unchanged. Demo preferences never read or overwrite live browser preferences.

## Service boundary

- The Supabase client is initialized lazily, so opening an already selected demo session does not restore or refresh a live token.
- Entering demo pauses live auth refresh. Leaving demo resumes it. In-flight access resolutions are invalidated when modes change.
- A guarded Supabase client and transport prevent calls while demo is active, including through a previously retained auth client. Service adapters branch before any live request. Unsupported operations fail explicitly and cannot fall through to live services.
- Profile uses fictional own-employment reads and session-only display-profile writes. Directory, organization and global search use the same explicit work-field projection from the fictional employee snapshot. Private contact and HR fields are excluded from that projection.
- Accounts and Roles render fictional read-only previews. Invitation delivery, account-access mutations and role assignment are unavailable in F02. Direct adapter attempts are blocked. Security Audit returns an empty fictional audit; it does not read the live audit.
- Invitation/password setup is unavailable in demo, including direct navigation to its URL. No fictional password setup, email delivery, upload, integration operation, health check or server persistence was added.
- Demo authorization remains a presentation and workflow simulation. The existing live API/RLS authorization remains authoritative.

## Ownership and deferred work

F03 owns normalized workflow entities, selectors, transitions and histories. The later page cards own their complete editors, validation and shared-data wiring. Older local fixtures and page-local interactions on those pages remain historical preview behavior until their cards are completed; F02 does not certify their persistence or cross-role consistency. In particular, task assignee fixtures still require F03/page-card normalization, and leave routing/balance/calendar, attendance, ticket/Support and HR workflows are not complete.

F04 owns the remaining shell accessibility and navigation work, including search selection handoff, notification projections and full drawer/menu focus behavior. The F02 controls use native buttons/selects, visible focus, status/error text and responsive wrapping. Accounts retains its existing internally scrolling table on narrow screens.

The Accounts and Roles page cards may add explicitly simulated session operations, with reason/history and clear labels. Production personal/emergency-contact editing, manager/HR employment changes, leave/attendance decisions, ticket workflows, provisioning and role changes require separately authorized backend validation, scope enforcement and audit contracts. F02 adds none of those integrations, schema changes or grants. Q01 remains responsible for complete cross-role UI verification after participating page cards are complete.

## Verification

- `pnpm build`: passed. Existing mixed static/dynamic staff API import and plugin-timing warnings remain.
- Targeted ESLint for every changed frontend JavaScript/JSX file: passed.
- `pnpm exec node --test tests/demo-session.test.mjs tests/protected-route.test.mjs tests/exported-authorization.test.mjs`: 12 checks passed. Includes stable relationships, work-field privacy, retained edits, explicit reset, invalid edits, corrupt snapshots and failed tab writes, plus existing authorization checks.
- `pnpm exec node tests/demo-boundary.browser.mjs`: exercises all permitted routes for every persona while recording live data/auth requests; verifies profile validation/persistence, task and preference session retention, persona isolation, search, reset/cancel/focus, corrupt-session recovery, blocked service writes, invitation denial, a fresh session, existing live-session restoration and production demo exclusion. Uses local mocked services only.
- `pnpm exec node tests/rbac.browser.mjs`: passed existing live-path login, role edits, workspace/route denial, revoked access, retry/error and sign-out scenarios against local mocks.
- Rendered Accounts and the persistent demo controls were inspected at desktop and phone sizes. Browser overflow checks cover 1440, 900, 560 and 390 CSS pixels with reduced motion. This is not a screen-reader audit or a full page-card accessibility review.
- `git diff --check`: passed. No dependency, backend, deployment, migration or live grant changes; no commits.

The browser checks establish the F02 boundary and session contract only. No deployed backend or complete multi-page business workflow was verified.
