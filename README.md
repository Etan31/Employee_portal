# Nexus Employee Portal

Nexus is an internal portal for employees, managers, HR administrators, support agents and
system administrators. Supabase sign-in, invitations, access checks, staff directory, profile
reads and account administration already have service integrations. Attendance, leave and
other business screens still contain sample records and local actions.

## Frontend planning

The [frontend redesign roadmap](docs/execution-roadmap.md) covers five dashboards and all
40 registered routes. The [control inventory](docs/ui-control-inventory.md) describes the
current implementation. The [interface specification](docs/frontend-role-ui-spec.md) and
[prompt guide](docs/prompt/README.md) describe the planned redesign.

P0 updates documentation only. Preserve F01–F03, including sign-in, invitation acceptance,
RBAC and navigation. Redesigned business pages will show labeled fictional examples from
shared frontend modules. Keep their existing service implementations in source and
disconnect them from the new views. No backend work is planned.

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
│   ├── routes/           Protected profiles and invitations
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

The root `.env` is shared by both apps (Vite reads it; the server loads it via `server/env.js`).
See `.env.example` for the configuration and [supabase/SETUP.md](supabase/SETUP.md)
for creating a fresh or replacement Supabase project.

Client (must be `VITE_`-prefixed, non-secret):

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Server (secret, never shipped to the browser):

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your-secret-key
ALLOWED_ORIGINS=http://localhost:5173
PORT=3000
NODE_ENV=development
```

The server requires `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (or legacy
`SUPABASE_SERVICE_KEY`). It verifies user tokens through Supabase Auth, supporting
the current signing keys without a shared JWT secret. The frontend also accepts
the legacy `VITE_SUPABASE_ANON_KEY` configuration.

## Local development

Frontend (from repo root, port 5173):

```bash
pnpm install
pnpm dev
```

Backend (port 3000):

```bash
cd server
pnpm install
pnpm dev      # nodemon; or `pnpm start`
```

Build the frontend for production (outputs to `client/dist`):

```bash
pnpm build
```

## API endpoints

All `/api/protected/*` routes require `Authorization: Bearer <supabase-jwt>`.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | none | Liveness check |
| GET | `/health/db` | none | Liveness + Supabase reachability |
| GET | `/api/protected/access-context` | JWT, active access | Current profile, roles and capabilities |
| GET | `/api/protected/profiles/me` | profile.self | Current user's profile and roles |
| GET | `/api/protected/profiles/:userId` | owner + profile.self | Fetch own profile |
| PUT | `/api/protected/profiles/:userId` | owner + profile.self | Update display name/avatar only |
| GET | `/api/protected/profiles` | account.read | Company account metadata only |
| POST | `/api/protected/invitations/:staffId/send` | account.invite | Deliver/reconcile an HR-requested invitation |

## Deployment

- **Vercel** serves `client/dist` statically and runs `api/index.js` as a serverless function
  (`vercel.json`). The Express static/catch-all block is skipped when `process.env.VERCEL` is set.
- **Render** runs `node server/index.js`, which also serves the built SPA from `client/dist`.

## Notes

- Identity foundation: [migration, invitation workflow and deployment gate](docs/identity-foundation.md).
- See [PRODUCT.md](PRODUCT.md) for product intent. Use the frontend roadmap for execution order.
- Use pnpm only; npm/yarn lockfiles are gitignored.
- Never commit `.env` or the Supabase service-role key.
