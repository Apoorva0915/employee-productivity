# Code Summary — u2-foundation

## Delivered

- **SESSION_SECRET fail-closed** (`src/lib/session.ts`): no default secret; `SessionConfigError` on missing/blank config.
- **Prisma**: `UserRole`, lockout/SSO fields, optional `passwordHash`; `ManagerReportee` model + additive migration `20251216000000_u2_foundation`.
- **Auth**: register (password ≥ 8), login with BR2.6 lockout window, SSO link (`src/lib/auth/*`, OIDC start/callback).
- **C7** `authorize` (`src/lib/authorize.ts`): read | mutate | admin per contract-summary.
- **Org APIs**: relationships CRUD (admin), reportees list (actor-scoped only).
- **Middleware**: cookie gate on `/api/*` excluding health and auth routes.
- **UI**: login/register + SSO link; `/admin` for `pilot_admin` via AppShell.
- **`.env.example`**: OIDC issuer/client/redirect keys documented.

## Test commands

- Unit-scoped: `npx vitest run src/lib/session.test.ts src/lib/auth src/lib/authorize.test.ts src/lib/org src/middleware.test.ts src/app/api/api.test.ts src/app/login/page.component.test.tsx`
- Full suite: `npm test` (green).

## Lint

`npm run lint` prompts for interactive ESLint setup (no committed ESLint config in brownfield root). Not run to completion in this Unit.

## Deferred / notes

- **U3**: Task/summary routes should call `authorize` before serving another user’s data (TODO at call sites).
- **`prisma generate`**: may fail on Windows with `EPERM` if the query engine DLL is locked; retry with IDE/processes not holding `node_modules/.prisma`.
- **OIDC**: Authorization URL and token exchange use OpenID discovery; configure `OIDC_*` env vars for Hosted UI / enterprise IdP.

## Non-changes (per plan)

U1 shell tokens, U7 health/logger, Cognito IaC, Redis, task `userId` authorization wiring (export only).