# P4 · F04 search review

Scope: F04 only, following the shared instructions, P4, F03 preservation check, F04 and completion checks. F05 was not started. This is implementation and intercepted browser evidence, not authorized-account evidence.

## Result and changed files

- `client/src/layouts/DashboardLayout/DashboardLayout.jsx` renders the new search disclosure. Its old query, directory load, people detail, result handlers and Ctrl/Cmd+K listener are disconnected. Navigation, profile/Settings gates, workspaces, notifications and sign-out retain their existing paths.
- `client/src/layouts/DashboardLayout/SearchPreview.jsx` supplies the fixed panel, real route-grant checks, `directory.read` people gate, labeled read-only field, inert lists and dismissal/focus behavior. Only disclosure state changes. `PreviewForm` blocks Enter submission. No live combobox, selectable results, search service or storage dependency exists.
- `client/src/layouts/DashboardLayout/SearchPreview.css` supplies the anchored desktop/tablet panel, full-width phone sheet, short-window scrolling, sticky close and token-based styles. Width stays within the trigger on desktop for zoom containment. Icons use Lucide; Nexus branding and primary colors are unchanged.
- `client/src/data/sampleSearch.js` supplies fixed route-example IDs and two invented work contacts with example-domain emails. Registry metadata supplies the labels; `canAccess` supplies all/any permission checks, including workspace gates. Contact examples are separate from the signed-in account.
- `client/src/layouts/DashboardLayout/DashboardLayoutWithLiveSearch.legacy.jsx` preserves the complete pre-F04 shell/search source, plus an explanatory comment. Nothing imports or mounts it, so its effects, directory request, keyboard handler and detail panel cannot run.
- `DESIGN.md`, `docs/ui-control-inventory.md` and this report document usage and evidence. No dependencies, routes, grants, server, SQL, existing tests or `docs/notes/` changed. No commit or deployment.

## States and accessibility

The product exposes closed/open populated examples only. `SearchPreviewPanel` supports separate no-results, skeleton, error and unavailable review renders, plus a populated view with no permitted page examples. These are isolated in ignored `tests/artifacts/f04/states.html` and `states.jsx`; there are no product state switches, fake loading delays or retry commands. Details, edit forms and confirmations are inapplicable: F04 permits only opening and dismissing the panel. Denial uses the unchanged real route guards.

The trigger has a stable name and `aria-expanded`/`aria-controls`; its labeled region contains h2/h3 headings, semantic lists, decorative icons and a visible Sample data label. The fixed field has a separate label and description. Rows have no links, click handlers, option roles or tab stops. Close and Escape restore focus; clicking plain content outside returns focus to the trigger. Tab leaving the disclosure closes it without stealing focus from the next control. There is no new animation. Close targets are 44 × 44 px. Existing theme text/focus colors and P3 form styling are reused.

## Role, viewport and isolation evidence

The ignored review runner is `pnpm exec node tests/artifacts/f04/review.mjs`. It uses headless Edge, intercepted Auth/access responses and the existing exported-grant database fixture for Employee, Manager, HR Administrator, Support Agent and System Administrator. Two additional restricted cases check only Dashboard/Profile and child grants without workspace grants. These restrictions exist only in the review responses; application authorization remains unchanged.

Every scenario verified exact permitted example labels, absence of denied examples, the entire people group gate, no result navigation, no editable value, no shortcut opening, Escape/close/outside dismissal, focus return, Tab exit, reload, a denied direct route, unknown-route 404 and absence of the legacy module. All seven scenarios passed at each size below; the machine-readable matrix has 49 rows in ignored `tests/artifacts/f04/results.json`.

| F04 viewport | Role scenarios | State and result |
|---|---|---|
| 1440 × 1000 desktop | All five roles + both restricted cases | Open populated, permission gates, panel bounds and reachable close passed |
| 768 × 1024 tablet | Same seven | Anchored narrower panel, bounds and close passed |
| 390 × 844 phone | Same seven | Full-width sheet, wrapping, bounds and close passed |
| 320 × 640 phone | Same seven | Full-width sheet, no page overflow, bounds and close passed |
| 720 × 450 intermediate | Same seven | Panel containment and close passed |
| 1024 × 400 short desktop | Same seven | Scrollable fixed panel with sticky close passed |
| 320 × 400 short phone | Same seven | Full-width scrollable panel and close passed |
| 1440 × 1000, 768 × 1024, 390 × 844 isolated renders | No account; no grants supplied | No-results, skeleton, error, unavailable and no-page populated variants passed at each size; fixed fields/Enter and no business traffic verified |

Employee additionally passed 200% CSS zoom at 1440 × 1000 and recoverable failed sign-out. At 390 × 844, browser-emulated touch dragging scrolled the panel, touch taps closed/reopened it, and opening the navigation drawer dismissed search; drawer Escape remained functional. Reduced motion was enabled throughout. Programmatic labels, keyboard-only opening, attempted typing, arrows/Enter, dismissal and focus were asserted. Desktop, tablet, phone, short-window, zoom and no-results screenshots were visually inspected against the existing E01/P3 typography, fields, focus treatment and colors.

During entry, focus, open, row clicks, Enter, dismissal and reload, the runner allowed only existing Auth endpoints and `get_access_context`; unexpected business calls failed the review. It observed no directory, staff, JSON preview, search or business write request. Storage snapshots before/after search interactions were identical; instrumented reads found no preference, draft or demo-store read. Window focus was also dispatched to exercise the unchanged access refresh path. Navigation/auth storage is accounted for separately from search. The legacy file was absent from loaded modules.

Screenshots and isolated state renders are local ignored review artifacts in `tests/artifacts/f04/`, including `employee-1440x1000.png`, `employee-768x1024.png`, `employee-390x844.png`, `employee-320x400.png`, `employee-200percent.png` and `state-{empty,skeleton,error,unavailable,populated}.png`. The isolated populated render uses no grants and verifies its no-page message and absent people group. No real records or credentials appear in captures.

## Checks

| Command | Observed result |
|---|---|
| `pnpm build` | Passed, including final JSX/CSS; existing plugin-timing advisory only |
| `pnpm test:rbac` | Passed 62/62 |
| `pnpm test:rbac:browser` | Passed all 10 scenarios: role homes, return paths, workspace persistence, denied mount, revocation, recovery and sign-out |
| `pnpm test:identity:browser` | Passed HR, Admin, Employee and invitation scenarios; all intercepted, no real invitation consumed |
| `pnpm exec node tests/demo-boundary.browser.mjs` | Passed stale response/account isolation, obsolete storage, access denial and production entry |
| `pnpm exec node tests/shell.browser.mjs` | Failed at line 64: the retained test tries to fill the removed `Search pages and people` combobox. This conflicts with F04's fixed disclosure. Earlier multi-workspace and navigation-grant assertions ran; later shell assertions did not run. The suite was not edited or weakened |
| `pnpm exec node tests/artifacts/f04/review.mjs` | Passed seven permission scenarios × seven viewport sizes, keyboard/focus, zoom, isolation and five isolated visual variants |
| `pnpm exec node tests/artifacts/f04/states-review.mjs` | Passed all five isolated variants at desktop, tablet and phone sizes, including normal-motion desktop and reduced-motion tablet/phone contexts |
| Targeted ESLint on active shell, new component and sample data; `git diff --check` | Passed |

The old shell test failure is an expected workflow conflict, not evidence that its later security checks passed. Supplemental F04 coverage checks the new behavior. The independent RBAC/identity/boundary suites supply the unchanged authentication, authorization, session recovery and routing evidence; no security regression was observed.

## Provider inventory and remaining limits

`App.jsx` still wraps the shell in the user-keyed `AppDataProvider`. Its legacy provider initializes notification/task/time seed modules on entry. F04 introduces no consumer and does not call `usePortalPreview`. Whole-entry business initialization isolation is therefore **not** complete in this staged migration.

Remaining source consumers are the shell's F05 notifications, TaskBox, TimeManagement, Profile, Employees, HrPeopleDirectory and EmployeeRecords. Profile, Employees, HR directory and records retain obsolete `demo` destructuring, even where the rendered branch does not use it. The preserved old `pages/Dashboard/Dashboard.jsx` and `pages/Manager/DemoTeamOverview.jsx` also reference the hook but are outside the active E01 path; the unmounted shell snapshot is an additional preserved reference. No `usePortalPreview` page consumer was found. Do not disconnect the provider before accounting for these consumers and cross-page state.

Authorized real accounts were unavailable, so real-account entry, real grant changes and narrower action-grant coverage remain unverified. Tests use intercepted services; all five role fixtures are not five real account sessions. Screen-reader speech, physical-device touch and native browser-toolbar zoom remain unverified; CSS zoom and browser-emulated input are the recorded checks. Tables/charts and alternatives are inapplicable to this list-only panel. Contrast reuses reviewed P3 tokens; no independent assistive-technology certification is claimed.

Stopped after F04. F05 remains untouched, including its mutable notification state and provider initialization.
