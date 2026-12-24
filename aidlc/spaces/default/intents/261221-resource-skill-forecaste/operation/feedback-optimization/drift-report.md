# Drift Report

**Upstream:** `dashboards`, `alarms`, `slo-config`, `deployment-log`, `test-results` (`load-test-results`), and `incident-plan`. Compared with per-unit `infrastructure-specification` and `environment-inventory`.

## Method

Compare the running local process, Compose PostgreSQL, build id, and schema against the local specification. Do not run AWS Config. [Q3]

## Current check

Observed at 2026-12-24T18:24:31Z unless noted.

| Facet | Specified | Observed | Drift |
|---|---|---|---|
| Compute | Local Next.js, `npm start` on port 3000 | `npm start` Ready on `http://localhost:3000` | None |
| Database | Compose PostgreSQL 16 with pgvector, host port 5440, database `productivity_assistant` | `pg_isready` accepted connections. Prisma datasource is `localhost:5440` / `productivity_assistant` | None |
| Schema | Prisma migrations via `npm run db:migrate` | `npx prisma migrate status` at 2026-12-24T18:27:53Z: 7 migrations found, database schema up to date | None |
| Build | Production build used by Deployment Execution | `.next/BUILD_ID` is `PyXlLIV09U1BGS5R2ZWHS`, matching `deployment-log.md` | None |
| Health | `GET /api/health` reports process and database | `{"status":"ok","database":true}` | None |
| Secrets | `DATABASE_URL` and `SESSION_SECRET` in local `.env`. `GEMINI_API_KEY` set. `FORECASTER_DEMO_PASSWORD` unset | Those names are present or absent as specified. Values were not printed | None |
| Cloud | No staging, production, or AWS account | None created | None |
| Catalog | Projects are provided in advance; users do not create them | Local `projects` count is 0 | Data gap, not infrastructure drift |

## Record commits versus running binary

Git `HEAD` is `18339aa`, which records later Operation documents. The running process still serves the Deployment Execution build of commit `32469f0`. Those later commits did not change the running binary. That is not application drift. [Q3]

## AWS Config and Trusted Advisor

Not applicable. `environment-inventory` records no AWS account.

## Assumptions & Open Questions

None.
