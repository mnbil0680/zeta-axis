# ZetaAxis API

NestJS backend for ZetaAxis, run with Bun. It owns the product catalogue, filtering, pricing, order checkout and tracking, service requests, authentication/RBAC, account requests, user management, dashboard summaries, and the file-backed local data stores.

## Development

From the repository root:

```bash
bun install
bun run dev
```

This starts the NestJS API on `http://localhost:3001/api` alongside the Next.js client on `http://localhost:3000`. You can also run just the API with `bun run dev:server` from the root, or `bun run start:dev` from this directory.

## API Documentation

Interactive Swagger/OpenAPI docs are available at:

- Swagger UI: `http://localhost:3001/api/docs`
- OpenAPI JSON: `http://localhost:3001/api/docs-json`

The OpenAPI document defines a bearer JWT security scheme named `bearer-auth`. Sign in with `POST /api/auth/login`, then use the returned `accessToken` as `Authorization: Bearer <token>`.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_PORT` | `3001` | API port (falls back to `PORT`, then `3001`) |
| `CLIENT_ORIGIN` | `http://localhost:3000` | Comma-separated allowed CORS origins |
| `ZETAAXIS_DATA_DIR` | `server/.data` | Directory for local order, service request, user, and account request JSON files |
| `ORDER_TOKEN_SECRET` | local development fallback | Secret used to sign order tracking tokens |
| `AUTH_JWT_SECRET` | local development fallback | Secret used to sign dashboard JWT bearer tokens |
| `AUTH_JWT_TTL_SECONDS` | `28800` | JWT and session lifetime in seconds (8 hours) |
| `SUPERADMIN_EMAIL` | `superadminanas@zetaaxis.com` | Fixed SuperAdmin email seeded on startup |
| `SUPERADMIN_PASSWORD` | `superadminanas@123456` | Fixed SuperAdmin password seeded on startup |

Set explicit `AUTH_JWT_SECRET` and `SUPERADMIN_PASSWORD` values before deploying outside local development.

## Authentication, Roles & Account Requests

Authentication is enforced by a global `JwtAuthGuard`; public routes are marked with `@Public()`. Permissions are enforced by a global `PermissionsGuard` using `@Permissions()` (all required) or `@AnyPermissions()` (any required). Passwords are stored as Node `scrypt` hashes (`scrypt$salt$hash`), and JWTs carry `{ sub, email, role }` with the configured TTL.

Roles and permissions:

- `SuperAdmin` — all permissions; sole owner of `users:manage` and `account_requests:review`.
- `Admin` — dashboard, profile, catalog management, read/update all orders, read/update all service requests.
- `Moderator` — dashboard, profile, catalog moderation, read all orders, read/update all service requests.
- `Supplier` — dashboard, profile, read all orders.
- `PrintVendor` — dashboard, profile, read all orders, update production statuses.
- `Delivery` — dashboard, profile, read all orders, update delivery statuses.
- `User` — dashboard, profile, read own orders/service requests matched by account email.

Exactly one fixed `SuperAdmin` account is seeded on module init (`usr_superadmin`). It cannot be suspended, recreated through the API, or duplicated. All other accounts are created only by `SuperAdmin`:

1. Manual creation via `POST /api/users` with any requestable role (`Admin`, `Moderator`, `Supplier`, `PrintVendor`, `Delivery`, `User`).
2. Public submission via `POST /api/account-requests`, followed by `SuperAdmin` approval or rejection.

Approval generates a temporary password (`Za-<hex>-A1!`) returned once in the approval response and never stored. The resulting account has `mustChangePassword: true` until it changes its password via `POST /api/auth/change-password`.

## Routes

Public routes:

- `GET /api`, `GET /api/health`
- `GET /api/catalog`, `/api/categories`, `/api/categories/:slug`
- `GET /api/products`, `/api/products/featured`, `/api/products/search`, `/api/products/:slug`
- `GET /api/services`, `/api/services/:slug`, `/api/shipping-rates`, `/api/settings`
- `POST /api/orders`, `POST /api/orders/lookup`, `GET /api/orders/:orderId?token=...`
- `POST /api/service-requests`
- `POST /api/auth/login`
- `POST /api/account-requests`

Authenticated routes:

- `GET /api/auth/me`, `POST /api/auth/change-password`
- `GET /api/dashboard/summary` — permission-aware summary counts
- `GET /api/orders` — role-scoped order list (`orders:read`)
- `PATCH /api/orders/:orderId/status` — allowed status transitions by role
- `GET /api/service-requests` — role-scoped request list (`service_requests:read`)
- `PATCH /api/service-requests/:requestId/status` — `Admin`/`Moderator`/`SuperAdmin`
- `GET /api/account-requests`, `POST /api/account-requests/:id/approve`, `POST /api/account-requests/:id/reject` — `SuperAdmin` only
- `GET /api/users`, `POST /api/users`, `PATCH /api/users/:id/status` — `SuperAdmin` only

## Tests

```bash
bun run test
bun run test:cov
bun run test:e2e
```

Server E2E tests isolate user/account/order data in a temporary `ZETAAXIS_DATA_DIR` via `test/e2e-setup.ts`. They cover Swagger/OpenAPI, authentication, SuperAdmin seeding/protection, manual account management, account-request approval/rejection, forced password changes, role-scoped order/service-request access, status transitions, and dashboard summaries.
