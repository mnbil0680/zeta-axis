# ZetaAxis

ZetaAxis is a Bun workspace with a Next.js storefront in `client/` and a NestJS API in `server/`.

```text
client/  Next.js 16 app (storefront, checkout, service forms, tracking UI, auth, role dashboards, Playwright E2E)
server/  NestJS API on Bun (catalog, filters, pricing, orders, tracking, service requests, auth/RBAC, account requests)
```

## Requirements

- [Bun](https://bun.sh) `1.4.3` (also declared as `packageManager` in `package.json`)

## Getting Started

Install dependencies from the repository root, then start both apps:

```bash
bun install
bun run dev
```

- Storefront: [http://localhost:3000](http://localhost:3000)
- API: [http://localhost:3001/api](http://localhost:3001/api) (`GET /api/health`)
- Swagger UI: [http://localhost:3001/api/docs](http://localhost:3001/api/docs)
- OpenAPI JSON: [http://localhost:3001/api/docs-json](http://localhost:3001/api/docs-json)
- Dashboard sign-in: [http://localhost:3000/login](http://localhost:3000/login)
- Account access request: [http://localhost:3000/request-account](http://localhost:3000/request-account)
- Role dashboard: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

The Next.js app fetches catalog, order, tracking, service-request, auth, and dashboard data from the NestJS API. Server Actions in `client/app/**/actions.ts` are thin proxies to the API; business logic and validation live in `server/src`. Protected dashboard routes read the HttpOnly `zetaaxis_session` cookie (`8h` max age) and redirect unauthenticated visitors to `/login`.

To run one app at a time:

```bash
bun run dev:client
bun run dev:server
```

## Authentication & Roles

The API uses JWT bearer authentication, with permissions enforced centrally by global Nest guards. The interactive Swagger docs describe every endpoint and expose a `bearer-auth` authorization scheme.

| Role | Capabilities |
| --- | --- |
| `SuperAdmin` | All permissions; the only role that can manage users and review/approve/reject account requests |
| `Admin` | Dashboard and profile, catalog management, read/update all orders and service requests |
| `Moderator` | Dashboard and profile, catalog moderation, read all orders, read/update all service requests |
| `Supplier` | Dashboard and profile, read all orders (dedicated supplier template) |
| `PrintVendor` | Dashboard and profile, read all orders, update production statuses (`design_approved`, `in_production`, `quality_check`) |
| `Delivery` | Dashboard and profile, read all orders, update delivery statuses (`out_for_delivery`, `delivered`, `completed`) |
| `User` | Dashboard and profile, read own orders and service requests by account email, submit public forms |

Exactly one fixed `SuperAdmin` account is seeded on startup:

```text
Email:    superadminanas@zetaaxis.com
Password: superadminanas@123456
```

All other accounts are created by the `SuperAdmin`, either manually or by approving a public request from `/request-account`. Approval generates a temporary password (`Za-<hex>-A1!`) that is shown once and never stored; the account must change it on first sign-in (`/dashboard/profile?change=required`). Account requests and user management live under `/dashboard/account-requests` and `/dashboard/users`.

Dashboard routes:

- `/login` — operator sign-in
- `/request-account` — public account access request form
- `/dashboard` — role-aware overview (Supplier, PrintVendor, Delivery templates)
- `/dashboard/orders` — role-filtered orders and allowed status updates
- `/dashboard/service-requests` — role-filtered service requests and updates
- `/dashboard/account-requests` — SuperAdmin request review/approval/rejection
- `/dashboard/users` — SuperAdmin manual account creation and suspension/reactivation
- `/dashboard/profile` — account details, permissions, and password change

## Configuration

| Variable | Used by | Default | Purpose |
| --- | --- | --- | --- |
| `API_URL` | client | `http://localhost:3001/api` | Base URL for server-side API requests |
| `NEXT_PUBLIC_API_URL` | client | unset | Optional public fallback for the API base URL |
| `API_PORT` | root/server | `3001` | API port in workspace dev/start scripts |
| `PORT` | Next.js | `3000` | Storefront port |
| `CLIENT_ORIGIN` | server | `http://localhost:3000` | Comma-separated CORS origins for the API |
| `ZETAAXIS_DATA_DIR` | server | `server/.data` | Local JSON storage for orders, service requests, users, and account requests |
| `ORDER_TOKEN_SECRET` | server | development fallback | Signing secret for order tracking links |
| `AUTH_JWT_SECRET` | server | development fallback | Secret used to sign dashboard JWT bearer tokens |
| `AUTH_JWT_TTL_SECONDS` | server | `28800` (8 hours) | JWT and session lifetime in seconds |
| `SUPERADMIN_EMAIL` | server | `superadminanas@zetaaxis.com` | Fixed SuperAdmin email seeded on startup |
| `SUPERADMIN_PASSWORD` | server | `superadminanas@123456` | Fixed SuperAdmin password seeded on startup |

## Developer Console

The interactive console wraps the common workspace, dependency, quality, and cleanup commands:

```bash
./scripts/zetaaxis.sh
# or
bun run menu
```

Direct commands are also available:

```bash
./scripts/zetaaxis.sh dev
./scripts/zetaaxis.sh deps
./scripts/zetaaxis.sh test
./scripts/zetaaxis.sh e2e
./scripts/zetaaxis.sh check
./scripts/zetaaxis.sh help
```

Server output and task logs are written to `.logs/`; runtime state lives in `.run/`. Both directories are gitignored.

## Quality Checks

From the repository root:

```bash
bun run lint           # ESLint for client + oxlint for server
bun run typecheck      # Next route typegen + tsc for both workspaces
bun run test           # client + server unit tests
bun run test:coverage  # coverage for both workspaces
bun run build          # compile NestJS + production Next.js build
```

Server-only checks:

```bash
bun run --cwd server test
bun run --cwd server test:cov
bun run --cwd server test:e2e
```

## End-to-end Tests

Playwright covers the storefront, cart and checkout, order tracking, service requests, auth and account-request approval with temporary-password changes, role dashboards, responsive layout, and accessibility checks.

```bash
bun run test:e2e
```

When no `PLAYWRIGHT_BASE_URL` is set, Playwright starts both the NestJS API (`:3001`) and the Next.js app (`:3000`) automatically and isolates E2E data in `.data/e2e/`. Set `PLAYWRIGHT_BASE_URL` to point the suite at an already running deployment. Server API E2E tests (`bun run --cwd server test:e2e`) cover Swagger, auth, user/account-request workflows, RBAC, orders, service requests, and dashboard summaries using a temporary data directory.

## Local Data

Orders, service requests, users, and account requests are stored as JSON files under `server/.data/` by default. Override the location with `ZETAAXIS_DATA_DIR`; browser E2E runs use `.data/e2e/` and server E2E suites use an OS temp directory. These runtime directories are gitignored.
