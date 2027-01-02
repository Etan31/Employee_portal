# Nexus Employee Portal

Nexus serves Employee, Manager, HR Administrator, Support Agent and System Administrator workspaces. Sign-in, password recovery, session refresh, invitation acceptance, access checks and navigation use the current account. The [route registry](client/src/data/nav.js) defines 40 protected routes. [App.jsx](client/src/App.jsx) handles `#/login`, `#/forgot-password`, `#/reset-password` and `#/accept-invitation` separately.

Business pages keep tabs, filters, and form layouts visible while waiting for an authenticated data source. Record lists and charts show empty states, and disconnected write actions stay disabled. Dashboard links open the corresponding features, including Task Box and Time Management. When invitation delivery is configured, Account directory shows the company’s account and invitation status, including each invited role, and **Invite user** opens [pending HR requests](docs/identity-foundation.md#operating-flow). See [product scope](PRODUCT.md), [design and accessibility](DESIGN.md) and the [review checklist](#frontend-review).

## Workspaces and access

Roles are open-ended. One account can hold multiple roles. Follow the [SOLID development guide](docs/feature-development.md) for every new or changed function, feature and role. Use permissions for access and keep personal settings independent of role names and workspace selection.

All five dashboards share `#/dashboard`. Users with multiple workspace grants can switch between their authorized dashboards. `#/my-dashboard` opens the employee view directly. Check the [route and permission tests](tests/unit/frontend-coverage.test.mjs) for the full mapping of routes, grants and preview IDs.

| Workspace | Cards | Scope |
|---|---|---|
| Employee | E01–E12 | Own tasks, attendance, corrections, leave and requests. Company directory entries show work fields only |
| Manager | M00–M06 | Current direct reports, team schedules, tasks and ordinary approvals. Exclude self-approval and private medical details |
| HR Administrator | H00–H10 | Company employment records, policies, leave administration, HR cases and reporting. Keep private data separate from directory fields |
| Support Agent | S00–S05 | Queue membership and assignment govern ticket access, including comments and attachments. HR cases require separate authorization |
| System Administrator | A00–A08 | Accounts, grants, configuration, audit and health. Private HR data and fallback leave approval require separate grants |

The original architecture decisions still guide development. Use one application with additive grants. Supabase Auth owns credentials and the database owns employment and permission records. [Route guards](client/src/components/ProtectedRoute/ProtectedRoute.jsx) check grants before mounting content. Sensitive operations also require current server or database authorization, record ownership and workflow checks. Preserve row-level security, audit changes with the verified actor and exclude credentials from logs. See [RBAC setup](docs/RBAC.md) and the [identity deployment guide](docs/identity-foundation.md).

### Undo countdown

Open the account menu and choose **Settings → Undo** (`#/settings?section=undo`). Select 3, 5, 10 or 20 seconds. The default is 5. The change saves to your account and starts the new countdown. **Undo** restores the previous duration. Closing the banner or letting it expire keeps your choice. The timer pauses while you hover over the banner or focus its controls.

The portal picks up changes from other devices at sign-in, on window focus and during the periodic account refresh. Apply [migration 012](supabase/migrations/012_undo_countdown.sql) after 011 before deploying the API and client. See [extending Undo](docs/feature-development.md#reuse-the-undo-banner) for the component contract.

### Frontend review

- F01–F03 cover account access, invitation setup and navigation. Check permitted and denied deep links, a revoked grant, a missing route, recovery and logout. Recheck permissions before returning to a saved destination.
- F04-F05 cover header search and notifications. The two panels and 45 workspace cards have [isolated preview states](tests/fixtures/preview-states.jsx). Inspect empty, loading, error and unavailable views. Verify disconnected forms keep submission and file pickers disabled. Test the live Undo setting separately.
- Verify dashboard links and confirm that links to missing records open the feature without a record selected. Check keyboard and touch access, nested dialogs, Escape, focus return, text alternatives for charts, reduced motion, 200% zoom and short or narrow screens. Inspect browser requests, cookies and storage on entry, focus, reload and logout.
- Record significant changes in the [activity log](docs/activity-log.md). The original blueprint, permission glossary, P1 audits, control inventory and page briefs are available in Git history at `a65bb85`. For example, use `git show a65bb85:docs/execution-roadmap.md` to inspect the earlier roadmap.

### Before connecting business operations

The [attendance and leave migration](supabase/migrations/010_attendance_leave.sql) and [database tests](tests/unit/attendance-leave.test.mjs) cover shifts, clock events, corrections, leave in hours, routing, ledger changes and audit. Keep event timestamps in UTC and calendar dates as dates. Confirm the company timezone (initially Asia/Manila), paid holidays, accrual rules and fallback approver before rollout. Check overnight shifts, duplicate punches and overlapping leave.

Define task ownership separately from ticket queues, confirm HR reporting scope and test revocation across teams and queues. Keep policy acknowledgments tied to a published version. Multi-company switching and commercial leasing remain deferred. Leasing would require separate capabilities and allocation checks. Mood collection remains outside scope.

## Stack

- **Frontend:** React 19 + Vite, Chart.js (lives at the repo root)
- **Backend:** Node + Express (`server/`)
- **Database / Auth:** Supabase (Postgres + Auth, RLS enforced)
- **Package manager:** pnpm (workspace)
- **Hosting:** Vercel (frontend + `api/` serverless), Render (Express server)

## Architecture

```
.
├── index.html            Frontend entry (root IS the Vite app)
├── vite.config.js        Builds to client/dist
├── client/src/           React app: pages/, layouts/, components/, hooks/, lib/, utils/, data/
├── server/               Express API
│   ├── app.js            App wiring: security headers, CORS, routes, static SPA, error handler
│   ├── index.js          Server bootstrap (Render / local)
│   ├── env.js            Loads .env and validates required vars at startup
│   ├── middleware/       JWT verification + RBAC guards
│   ├── routes/           Identity gateway, protected profiles and invitations
│   ├── services/         Invitation delivery and identity synchronization
│   └── utils/            supabaseAdmin client, logger
├── api/index.js          Vercel serverless entry (re-exports server/app.js)
└── supabase/             SQL migrations, seed, and RLS policies
```

There is no `client/package.json` — the frontend is defined by the **root** `package.json` and
runs from the repo root.

## Prerequisites

- Node.js compatible with the locked Vite version (`^20.19.0 || >=22.12.0`). Render uses 22.20.0.
- pnpm

## Environment

Copy `.env.example` to an ignored root `.env` and fill it in locally. Configure the same variables on the API host. See [database setup](supabase/SETUP.md) for a new project.

- `SUPABASE_URL` identifies the project. The build uses its project reference to name the existing user session.
- `SUPABASE_PUBLISHABLE_KEY` is required for sign-in, refresh, access checks and invitation acceptance through `/api/identity`. Use a current publishable key. Remove old client-prefixed keys from local and hosted environments.
- `SUPABASE_SECRET_KEY` (legacy fallback `SUPABASE_SERVICE_KEY`) is for privileged server operations only. Keep both API keys on the server, out of frontend variables, cookies and browser storage.
- For a separate frontend and API, set `CLIENT_URL` to the frontend origin on the API host and `VITE_API_URL` to the API origin when building the frontend. Use scheme, hostname and any port, without a path. If Express serves the frontend, set `VITE_API_URL` at runtime too. Leave `VITE_API_URL` blank to use the portal's origin and the Vite proxy in development.
- Set `INVITATION_REDIRECT_URL`, `PORT` and `NODE_ENV` for each deployment. Allowlist the portal root in Supabase Auth.
- Set `PASSWORD_RESET_REDIRECT_URL` on the API host to the portal root, including the final slash. For example, use `http://localhost:5173/` locally and your HTTPS portal origin in production. See [password recovery setup](docs/identity-foundation.md#password-recovery).

The identity gateway adds the publishable key upstream and passes the user's bearer token for authenticated requests. The SDK keeps its user-specific session across reloads. The Axios client enables credentials for access checks and invitation acceptance.

## Local development

From the repository root, run `pnpm install --frozen-lockfile` once. Run `pnpm dev` to start Vite and the API together. Vite serves http://localhost:5173 and proxies `/api` to the configured backend port (default 3000). Restart both processes after configuration changes. `pnpm build` emits `client/dist`.

To run the services in separate terminals, use `pnpm dev:frontend` and `pnpm dev:server` from the repository root.

## Verification

Unit and integration tests use Jest. Browser and end-to-end tests use Playwright Test. See the [testing conventions for contributors and coding agents](docs/feature-development.md#testing-for-contributors-and-coding-agents).

| Command or directory | Coverage |
|---|---|
| `pnpm lint` and `pnpm build` | Source checks and production frontend |
| `pnpm test:unit` or `pnpm test:rbac` | Runs the Jest suite in `tests/unit/`, including authorization, PGlite migrations and policies, API, identity and domain checks |
| `pnpm test:browser` | Runs the current Playwright Test suites serially, streams logs and results to the terminal, and saves an HTML report. Run `pnpm build` first for production checks. Tests use temporary local servers and intercepted responses or a local identity provider. Install Edge on Windows or run `pnpm exec playwright install chromium` elsewhere |
| `pnpm test:browser:report` | Opens the latest Playwright HTML report from `tests/artifacts/playwright-report/`. Review test steps, logs, and failure details. Press Ctrl+C to stop the local report server |
| `pnpm test:report` | Runs Jest, streams results to the terminal, and opens an HTML report with test results and logs under `tests/artifacts/test-reports/`. Pass a path such as `tests/unit/rbac.test.mjs` for one file. Pass `browser` or an active browser test path to run Playwright and open its report when finished. Use `--no-open` to save the report for later |
| `pnpm test:rbac:browser` and `pnpm test:identity:browser` | Run the access or identity suite individually |
| `tests/helpers/` and `tests/fixtures/` | Shared browser harness, exported grants, isolated state renders and historical simulation inputs |
| `tests/browser/legacy/` | Earlier live-page contracts, retained separately. Run `pnpm exec node tests/browser/legacy/<name>.browser.mjs` individually. They target earlier selectors and workflows |
| `tests/artifacts/` | Ignored local diagnostics |

Browser fixtures exercise the UI without sending credentials or invitations to a provider. To capture traces for failures, run `pnpm test:browser --trace retain-on-failure`. Complete the [staging checks](docs/identity-foundation.md#verification-and-next-gate) before rollout.

## API endpoints

`/api/identity` permits only password sign-in, refresh, reading the current user, password setup, logout, access resolution and invitation acceptance. All `/api/protected/*` routes require `Authorization: Bearer <supabase-jwt>`.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | none | Liveness check |
| GET | `/health/db` | none | Liveness + Supabase reachability |
| GET | `/api/protected/access-context` | JWT, active access | Current profile, roles and capabilities |
| GET | `/api/protected/profiles/me` | profile.self | Current user's profile and roles |
| GET | `/api/protected/profiles/:userId` | owner + profile.self | Fetch own profile |
| PUT | `/api/protected/profiles/:userId` | owner + profile.self | Update display name/avatar only |
| GET | `/api/protected/profiles` | account.read | Company account metadata only |
| GET | `/api/protected/invitations` | account.read + account.invite | Pending HR requests for this company, or an unavailable status when delivery is unconfigured |
| GET | `/api/protected/invitations/directory` | account.read | Company account directory with invitation status and invited role |
| POST | `/api/protected/invitations/:staffId/send` | account.invite + role.assign for non-Employee roles | Deliver or reconcile an HR-requested invitation with one [initial role](docs/identity-foundation.md#data-and-api-ownership) |

## Deployment

- **Vercel** serves `client/dist` statically and runs `api/index.js` as a serverless function
  (`vercel.json`). The Express static/catch-all block is skipped when `process.env.VERCEL` is set.
- **Render** runs `node server/index.js`, which also serves the built SPA from `client/dist`.

### Employee privacy notice and terms

Login, account setup and Settings share the same public documents. Opening them does not record consent or change account activation.

1. Configure [company.js](client/src/data/legal/company.js) for the employer served by this deployment. Use public contact details only. Confirm the legal name, address, privacy officer and email, security contact, grounds for processing, providers, processing locations, incident response and retention periods before rollout. The defaults refer questions to HR and leave unknown dates and periods unspecified.
2. Edit [privacyNotice.js](client/src/data/legal/privacyNotice.js) or [termsOfUse.js](client/src/data/legal/termsOfUse.js). Each document has its own `version`, `updatedOn` and optional `effectiveOn` (YYYY-MM-DD). Update the version and dates of every affected document, including when shared company settings change.
3. Keep earlier revisions in Git. Rebuild and redeploy the frontend to publish changes across all three entry points.

## Notes

- Identity foundation: [migration, invitation workflow and deployment gate](docs/identity-foundation.md).
- Use [the verification commands](#verification) after changing a route, grant or workflow.
- Use pnpm only; npm/yarn lockfiles are gitignored.
- Never commit `.env` or the Supabase service-role key.
