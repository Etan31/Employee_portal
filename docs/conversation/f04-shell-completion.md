# F04 shell, shared controls, and demo visibility

Implemented 2026-12-09. Scope: the application shell, dashboard workspace selection, and shared UI primitives. Nexus keeps its dense light console, existing Fira typography, blue accent, route registry, capability checks, and development-only demo boundary.

## Current contract

- `useWorkspace` provides one subscribed tab preference for the sidebar and dashboard. Either selector updates the other even when the dashboard hash does not change. Permitted direct feature links select their workspace. Unauthorized stored preferences fall back to an available workspace. System Administration and HR Administration stay separate.
- Primary navigation and workspace tools are capability filtered. Search includes permitted registered routes, including workspace tools and hidden shared destinations. A page capability without its workspace grant cannot produce a result.
- Demo search reads the canonical work-safe employee selector and updates when shared fictional employment changes. Selecting a person opens a stable-ID detail panel with job title, department, manager, and work email. Demo email is text. Private contact and emergency fields are not projected. The panel links to the general employee directory; selected-person handoff into the unfinished S06 directory is not claimed.
- Live search retains the existing `getDirectory` adapter and distinguishes loading, failure/retry, and empty results. Failure retains the search text. Persona/mode changes remount the shell, clearing cached people and pending response ownership.
- The fixed header and sidebar identify the active mode. Shared modal panels and confirmations repeat the demo marker so it stays visible when they cover a phone screen. The persistent demo section identifies the fictional persona, tab lifetime, reset, exit, and workflow-simulation boundary. Page sample notices cannot be globally dismissed; the obsolete `nx:demoBannerDismissed` value no longer hides them. Inventory labels such as WIRE are not presented as runtime modes.
- Demo notifications use the existing persona-scoped shared selector and `notification.read` operation. Read flags survive navigation, refresh, and persona switching. Mark all affects only the current persona. Notification access and settings links require their respective capabilities. Live notifications remain explicitly labeled samples, with their existing in-memory read behavior. Failed sample-module loading has an explicit reload action; no notification backend was added.
- Account actions use the current identity and capabilities. The menu supports arrows, Home, End, Tab, Escape, outside dismissal, and focus return. Live sign-out failures are visible and retryable. Demo exit retains its isolated auth behavior.
- Search supports Ctrl/Cmd+K, an ARIA combobox/listbox, arrow selection, Enter, Escape, pointer selection, and keyboard access to retry. Search remains visible on phone layouts.
- The mobile navigation drawer and shared panels/confirmations use native modal dialogs, title association, background isolation, explicit Tab boundaries, Escape, and focus restoration. Nested cancellation closes only the top dialog. Viewport changes close the drawer; direct navigation closes shell popovers. A skip link targets main content.
- Shared tables have captions, scoped headers, a keyboard-scrollable region, and explicit detail buttons. Inline actions do not also activate a row. Loading/error/retry and configurable empty messages are available as props. Callers remain responsible for stable row IDs and domain behavior.
- Confirmation callbacks display pending/error states, prevent duplicate confirmation while pending, and retain surrounding drafts after rejection. Owning pages still supply validation and decide when to close a successful form.

## Verification

Automated evidence is local and uses fictional data or intercepted live-service fixtures. No real account, email, upload, backend write, integration, or health check is performed.

- `pnpm build` passes. Existing mixed static/dynamic `staff.api.js` and plugin-timing warnings remain.
- Targeted ESLint passes for all changed application modules.
- `pnpm exec node --test tests/demo-session.test.mjs tests/demo-contracts.test.mjs tests/protected-route.test.mjs tests/exported-authorization.test.mjs`: 31 tests pass.
- `pnpm exec node tests/shell.browser.mjs`: F04 acceptance coverage, including six personas, both workspace selectors, direct links, private-field exclusion, shared search projections, read persistence, denied controls/routes, nested dialogs, draft retention, table states, service isolation, and mocked live search/sign-out/module failure recovery.
- `pnpm exec node tests/rbac.browser.mjs`: existing live-auth mock regression scenarios pass.
- `pnpm exec node tests/demo-boundary.browser.mjs` passes the existing F02 route/privacy/service isolation, refresh/persona/reset, fresh-session, mocked live-session restoration, and production demo-exclusion checks. Assertions now use the combobox/listbox and native reset dialog semantics.
- `pnpm exec node tests/demo-contracts.browser.mjs` passes the existing F03 mounted subscription, draft retention, refresh/persona persistence, shared operation, reset, and service-isolation checks. The closed drawer is now correctly hidden from keyboard and assistive navigation.

Reviewed rendered desktop, phone, drawer, and dialog captures. The browser checks cover 1440, 900, 560, 390, and 320 CSS-pixel widths with reduced motion. This is not a screen-reader, physical-device, or complete application accessibility certification.

## Deferred work

F04 verifies the shared shell contract. Individual page cards still own their inline fixtures, remaining no-op controls, form validation, entity destinations, histories, calculations, and selected-person directory detail. Notifications currently mark read; complete entity-specific notification handoffs await their owning pages. Q01 owns complete cross-role UI flow verification after participating cards are complete.

Production notification delivery/read persistence, server-side scope enforcement, permission changes, and new employee/workflow APIs require separate backend work and authorization. Existing live auth, directory, profile, accounts, roles, and audit adapters remain intact. No dependencies, schema/migrations, deployment settings, live grants, or commits are changed.
