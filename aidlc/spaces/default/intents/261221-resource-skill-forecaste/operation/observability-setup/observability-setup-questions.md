# Observability Setup Questions

## Q1. [Operations] What golden signals should the local run track?

The approved `monitoring-design` for each unit keeps latency, failures, and denied requests on the existing application logger. `infrastructure-specification` keeps one local Next.js process and one Compose PostgreSQL database. `GET /api/health` already reports process and database status.

A. Track latency, traffic, errors, and saturation from `GET /api/health`, the structured application log, and Compose PostgreSQL readiness. Do not add CloudWatch.
B. Add CloudWatch metrics for latency, traffic, errors, and saturation.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Track latency, traffic, errors, and saturation from `GET /api/health`, the structured application log, and Compose PostgreSQL readiness. Do not add CloudWatch.

## Q2. [Operations] Which SLOs and SLIs apply?

`performance-design` and `monitoring-design` already set p95 budgets: access under 500 milliseconds; Users & roles, Audit & AI log, projects, baseline, technologies, and forecast under 1 second; tracker, report, CSV, and matcher under 2 seconds; advisor unavailable within 30 seconds. Reliability design fail-closes reads with 503.

A. Keep those approved p95 and advisor-timeout targets for the local run, and treat `GET /api/health` with `database` true as the availability SLI for a local session.
B. Replace them with a single 99.9 percent monthly availability SLO on AWS.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Keep those approved p95 and advisor-timeout targets for the local run, and treat `GET /api/health` with `database` true as the availability SLI for a local session.

## Q3. [Operations] What dashboard layout does the team need?

Every unit `monitoring-design` says no new dashboard. The operator views are the local application log, `GET /api/health`, Audit & AI log for a System Admin, and the process terminal.

A. No new dashboard. Use health, the local log, and Audit & AI log.
B. Add a CloudWatch dashboard per unit.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. No new dashboard. Use health, the local log, and Audit & AI log.

## Q4. [Operations] What log retention and aggregation rules apply?

`security-design` keeps session secrets, password hashes, and Gemini credentials out of logs. `monitoring-design` adds no log aggregator.

A. Keep structured JSON on the local process standard output for the local session. Do not add a log aggregator. Do not log secrets or personal free text.
B. Ship logs to CloudWatch Logs with 90-day retention.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Keep structured JSON on the local process standard output for the local session. Do not add a log aggregator. Do not log secrets or personal free text.

## Q5. [Operations] What distributed tracing instrumentation is needed?

Delivery is one Next.js process. The approved `monitoring-design` adds no tracing service. Each forecaster route already logs `durationMs`.

A. No distributed tracing service. Use the per-request `durationMs` log entries as the local timing record.
B. Add AWS X-Ray tracing.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. No distributed tracing service. Use the per-request `durationMs` log entries as the local timing record.
