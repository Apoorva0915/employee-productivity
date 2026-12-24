# Deployment Log

**Upstream:** `cd-config`, `deployment-strategy`, `environment-inventory`, and `build-test-results`. Rollback steps are in `rollback-runbook.md`.

## Target

Local recreate of the Employee Productivity Assistant with the Project Forecaster features. The target is the provisioned local environment in `environment-inventory`. There is no staging or production environment. [Q1] [Q3]

Commit: `32469f0` on `main`. Production build id: `PyXlLIV09U1BGS5R2ZWHS`. Process: `npm start` on `http://localhost:3000`.

## Pre-deployment checks

| Check | Result |
|---|---|
| Compose PostgreSQL running and accepting connections | Pass. Container `ai-dlc-postgres-1`. `pg_isready` accepted connections on `productivity_assistant`. |
| Migrations | Pass. `npm run db:migrate` found 7 migrations and none pending. [Q2] |
| Production build output | Pass. `.next/BUILD_ID` is present. |
| Port 3000 | Pass. Free before start. |
| CI gates in `build-test-results` | Pass for this commit: migrate, type check, 70 files and 373 tests, and production build. |
| Secrets | `DATABASE_URL` and `SESSION_SECRET` stay in local `.env`. Values were not printed. `FORECASTER_DEMO_PASSWORD` is unset. |
| Deployment window | Local start now, then smoke and health checks. [Q4] |

## Database migration log

No migration was pending. `npm run db:migrate` was rechecked before start. No new backup was taken for this start, and the Compose volume was left in place. [Q2]

## Release steps

1. Confirmed the local checks named by `cd-config`.
2. Left the existing production build in place. Port 3000 was free, so a rebuild was not required.
3. Started `npm start`. Next.js reported Ready.
4. Ran the smoke checks from `deployment-strategy`.
5. Left the local production server running.

## Security implications

No IAM role, network policy, or encryption setting changed. The start used the existing local Compose port `5440:5432` and the existing session cookie. Unsigned requests to protected screens and APIs were refused. `.env` was not committed.

## Rollback

If this local start fails, follow `rollback-runbook.md`: stop `npm start`, check out the earlier commit, start again, and restore a named backup only when the data itself must return. Do not wipe the Compose volume unless that backup exists.

## Assumptions & Open Questions

None.
