# Dashboards

**Upstream:** `performance-design`, `security-design`, `reliability-design`, `monitoring-design`, and `infrastructure-specification`.

## Layout

No new dashboard is added. [Q3] The approved `monitoring-design` for `u1-access-personas`, `u2-projects-baseline`, `u3-monthly-forecast`, `u4-tracker-report`, and `u5-matcher-advisor` names the local application log, Audit & AI log, and the process as the operator views. `infrastructure-specification` keeps one local Next.js process. There is no CloudWatch dashboard.

## Operator views

| View | Where | What it shows |
|---|---|---|
| Application health | `GET /api/health` | `status` `ok` or `degraded`, and `database` true or false. Always HTTP 200. |
| Process log | The `npm start` or `npm run dev` terminal | Structured JSON lines from `src/lib/logger.ts`: `ts`, `level`, `message`, and route meta such as `durationMs`. |
| Database readiness | `docker compose exec postgres pg_isready -U postgres -d productivity_assistant` | Whether Compose PostgreSQL is accepting connections. |
| Audit & AI log | `/audit` for a System Admin | Insert-only audit entries and advisor-run records. |
| Latency checks | `npm test` | The local p95 checks named by `performance-design`. |

## Golden signals on these views

| Signal | Local source |
|---|---|
| Latency | `durationMs` on access, users, audit, AI log, tracker, report, CSV, matcher, and advisor log lines. Over-budget reads log `forecaster_report_over_budget` or `forecaster_matcher_over_budget`. [Q1] |
| Traffic | Request log lines such as `forecaster_report_request`, `forecaster_matcher_request`, `forecaster_access_decision`, `forecaster_users_read`, and `forecaster_audit_read`. |
| Errors | `level` `error` lines, including `forecaster_*_failed`, `forecaster_*_unavailable`, and `health database probe failed`. Fail-closed reads return 503. [reliability-design] |
| Saturation | `GET /api/health` `database` false, Compose PostgreSQL not accepting connections, or the process not listening on port 3000. |

## Current local observation

On 2026-12-24T17:55:56Z the production-style process started in Deployment Execution was still serving. `GET /api/health` returned `{"status":"ok","database":true}`. Compose PostgreSQL accepted connections.

## Security

These views do not add a new identity or network path. Logs omit session secrets, password hashes, Gemini credentials, the Gemini URL, note text, skills text, and advisor draft text, matching `security-design`. [Q4]

## Assumptions & Open Questions

None.
