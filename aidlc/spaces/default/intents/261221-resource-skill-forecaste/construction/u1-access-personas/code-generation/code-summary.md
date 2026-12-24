# Code Summary — u1-access-personas

## Files created

- `prisma/migrations/20261223000000_u1_access_personas/migration.sql`
- `prisma/seed-forecaster.ts`
- `prisma/seed-forecaster-hooks.mjs`
- `src/lib/forecaster/types.ts`
- `src/lib/forecaster/registry.ts`
- `src/lib/forecaster/register-contributions.ts`
- `src/lib/forecaster/landing.ts`
- `src/lib/forecaster/personal-data.ts`
- `src/lib/forecaster/access.ts`
- `src/lib/forecaster/http.ts`
- `src/lib/forecaster/page-access.ts`
- `src/lib/forecaster/seed.ts`
- `src/lib/forecaster/data-model.test.ts`
- `src/lib/forecaster/landing.test.ts`
- `src/lib/forecaster/access.test.ts`
- `src/lib/forecaster/seed.test.ts`
- `src/app/api/forecaster/access/route.ts`
- `src/app/api/forecaster/users/route.ts`
- `src/app/api/forecaster/users/[userId]/persona/route.ts`
- `src/app/api/forecaster/projects/[projectId]/ownership/route.ts`
- `src/app/api/forecaster/audit/route.ts`
- `src/app/api/forecaster/ai-log/route.ts`
- `src/app/api/forecaster/forecaster-routes.test.ts`
- `src/app/api/forecaster/access-latency.test.ts`
- `src/app/users/page.tsx`
- `src/app/audit/page.tsx`
- `src/app/denied/page.tsx`
- `src/app/projects/page.tsx`
- `src/app/projects/[projectId]/page.tsx`
- `src/app/projects/[projectId]/forecast/[month]/page.tsx`
- `src/app/tracker/page.tsx`
- `src/app/report/page.tsx`
- `src/app/advisor/page.tsx`
- `src/components/forecaster/shared.tsx`
- `src/components/forecaster/ForecasterFrame.tsx`
- `src/components/forecaster/UsersScreen.tsx`
- `src/components/forecaster/AuditScreen.tsx`
- `src/components/forecaster/DeniedScreen.tsx`
- `src/components/forecaster/PlaceholderScreen.tsx`
- `src/components/forecaster/useForecasterAccess.ts`
- `src/components/forecaster/forecaster.component.test.tsx`
- `src/components/shell/ForecasterNav.tsx`

## Files modified

- `prisma/schema.prisma` — forecaster persona, ownership, audit, and demo-seed models. The existing user roles stay.
- `package.json` — `db:seed-forecaster`.
- `.env.example` — `FORECASTER_DEMO_PASSWORD` with no value.
- `.gitignore` — `backups/`.
- `src/lib/session.ts` — optional stored `next`.
- `src/app/api/auth/login/route.ts`, `register/route.ts`, `sso/start/route.ts`, `sso/callback/route.ts` — landing path. The SSO start handler now requires the incoming request so the production type check can read `next`.
- `src/app/login/page.tsx`, `src/app/register/page.tsx` — carry `next` and follow `landingPath`.
- `src/app/tasks/page.tsx`, `src/app/admin/page.tsx`, `src/app/summaries/daily/page.tsx`, `src/app/summaries/weekly/page.tsx` — load access context and pass it to the shared header.
- `src/components/shell/AppShell.tsx`, `AppHeader.tsx`, `AppMain.tsx`, `types.ts` — forecaster links, identity, and wide forecaster pages.
- `src/app/globals.css` — forecaster header, menu, table, dialog, and feedback styles.
- `src/components/forecaster/UsersScreen.tsx`, `AuditScreen.tsx`, `shared.tsx` — `data-testid` values on persona save, reassignment, filters, tabs, Retry, and dialog actions.

## Key implementation decisions

- The existing session remains the only sign-in. `pilot_admin` is System Admin. Project Manager and Management are stored beside the existing employee or manager role.
- Every access decision reads the stored role and persona from the database. A database failure on a forecaster route throws `AccessUnavailableError` and returns 503.
- Password login, registration, and the SSO callback follow `landingPath`. A failed SSO return keeps a safe stored `next` on the login URL.
- Later forecaster routes currently show a temporary placeholder that says the page is not available yet and offers a way back to Tasks. The owning later unit replaces that placeholder.
- Audit entries are insert-only. The migration refuses update, delete, and truncate.
- The demo seed reads `FORECASTER_DEMO_PASSWORD` from the local environment or the local `.env` file. When that variable is unset, the command stops and creates no demo users. An existing email is left unchanged.
- Phoenix ownership is not created by this seed. Projects and baseline calls `createOwnership` when that unit seeds the provided project.

## Test coverage summary

- Unit command: `npx vitest run src/lib/forecaster src/app/api/forecaster src/components/forecaster src/app/users src/app/audit src/app/denied` — 27 files, 190 tests, passed.
- Full suite: `npm test` — 70 files, 373 tests, passed. The existing productivity tests stayed green.
- `npx tsc --noEmit` passed.
- `npm run build` passed, including Prisma generate and the Next.js production type check.
- Access-route checks in `src/app/api/forecaster/access-latency.test.ts` take 20 mocked samples and keep the access-decision p95 under 500 ms and the Users and Audit p95 under 1 second. p95 is the 19th sorted value.
- The local migration was applied earlier. The audit triggers are present on `audit_entries`.
- `npm run db:seed-forecaster` with `FORECASTER_DEMO_PASSWORD` unset stopped with `FORECASTER_DEMO_PASSWORD must be set` and exit code 1.

## Tests written but not executed in this stage

- Live insert-only checks that attempt `UPDATE`, `DELETE`, and `TRUNCATE` against PostgreSQL were not run. The migration text is covered by `src/lib/forecaster/data-model.test.ts`. The live probe was not run because it writes to the local database.
- The demo seed was not run with a password set, because the local `.env` does not set `FORECASTER_DEMO_PASSWORD`.
- The desktop browser matrix was not run in this stage. Build and Test checks the local application.
- `next lint` was not run. The repository has no ESLint configuration, and `next lint` stops to ask how to configure ESLint.

## Deviations from the plan

- `createOwnership` takes the acting user id as its fourth argument so the first ownership audit entry records who wrote it. The approved functional design names the seed transaction write; the extra argument is the actor of that audit entry.
- The seed command is a Node script with a small module hook so it can load the forecaster modules and the local `.env` file. No dotenv package was added.
- The temporary placeholders required by the access design are present. Later units replace them.
- The recorded unit command also runs later units' tests that live under the same forecaster folders. Those tests stay green with this unit's work.
