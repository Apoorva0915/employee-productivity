# Health Check Report

**Upstream:** `cd-config`, `deployment-strategy`, `environment-inventory`, and `build-test-results`.

## Verdict

**Pass.** The local application is serving, and the database probe reports healthy.

## Application

| Check | Expected | Actual | Result |
|---|---|---|---|
| Process | `npm start` listening | Next.js 15.5.29 Ready on `http://localhost:3000` | Pass |
| `GET /api/health` | Always HTTP 200 | HTTP 200 | Pass |
| Health body | `status` `ok` and `database` true | `{"status":"ok","database":true}` | Pass |
| Probe budget | Database probe timeout 2000 ms | Health request completed inside the smoke window | Pass |

## Database

| Check | Expected | Actual | Result |
|---|---|---|---|
| Compose service | PostgreSQL accepting connections | `ai-dlc-postgres-1` running; `pg_isready` accepted connections | Pass |
| Schema | Migrations current | 7 migrations found, none pending | Pass |

## Dependent services

The required dependent service is local Compose PostgreSQL, as recorded in `environment-inventory`. Gemini is optional for matcher, tracker, and report. This health check did not call Gemini.

## Rollback signal

A later failure of `GET /api/health`, login, or a previously working signed-in screen is a rollback trigger in `rollback-runbook.md`. None of those failures occurred on this start.

## Assumptions & Open Questions

None.
