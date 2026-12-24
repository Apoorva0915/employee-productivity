# Deployment Strategy

**Upstream:** `ci-config`, `quality-gates`, per-unit `infrastructure-specification`, and per-unit `cicd-pipeline`.

## Strategy

Recreate on the local machine. Stop the running Next.js process, check out the commit that passed the CI gates, apply migrations, and start the application again. [Q1]

Blue/green and canary are not used. There is one local process and no traffic switch.

## Why this strategy

The affirmed deployment practice is manual and local. The infrastructure specifications keep one Next.js application and one PostgreSQL 16 database. There is no staging or production environment.

## Release steps

1. Stop `npm run dev` or `npm start`.
2. Check out the commit that passed the CI gates.
3. Run `npm ci` if dependencies changed.
4. Back up the database when a migration is pending.
5. Run `npm run db:migrate`.
6. Start with `npm run dev`, or `npm run build` and `npm start`.
7. Run the smoke check: `GET /api/health` returns database true, and `GET /login` returns 200. An unsigned-in visit to `/projects` redirects to sign-in.

Stop `npm run dev` or `npm start` before `prisma generate` on Windows.

## Approval

The person doing the local delivery starts the application after the type check, tests, and production build succeed. No separate production approval exists. [Q3]

## Feature flags

No feature-flag service is used. Incomplete work does not reach `main`. [Q5]

## Database

Migrations are forward-only with `npm run db:migrate`. A release that adds tables leaves earlier application commits able to start, because those commits do not read the new tables. A rollback that must also restore data uses the named backup in the rollback runbook.

## Assumptions & Open Questions

None.
