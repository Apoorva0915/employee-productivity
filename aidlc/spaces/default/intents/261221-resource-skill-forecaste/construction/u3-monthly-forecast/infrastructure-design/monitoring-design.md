# Monitoring Design — u3-monthly-forecast

**Upstream:** `observability-design.md`, `reliability-design.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `logical-components.md`, `components.md`, `functional-spec.md`, `contract-summary.md`.

No new monitoring service is added. Forecast routes write through the existing application logger. [Q2] [NFR5.5]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Forecast month latency | Duration on the forecast-month log entry | Under 1 second for 95 percent of requests, with about 50 projects and about 10 rows | Opening a month stays responsive. [NFR1.1] |
| Forecast write latency | Duration on the add, edit, remove, note, submit, and revise log entries | Under 1 second for 95 percent of requests | A save stays inside the headcount-check budget. [NFR1.2] |
| Month-status latency | Duration on the month-status read used by Projects and Project baseline | Under 1 second for about 50 projects and three window months | Project screens keep their own one-second target. [NFR1.3] |
| Forecast failures | Existing application logger | Any database failure is visible | An operator can see a fail-closed forecast read or write. [NFR5.2] |

Each forecast route writes its duration entry, including when the request is allowed.

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Forecast unavailable | Database failure or month-status provider failure logged as error | High | Local application log |
| Refused forecast write | Refused write logged as warn, with projectId, month, actorUserId, action, and outcome | Low | Local application log |
| Denied forecast request | Denied request logged as warn, with projectId, month, actorUserId, and status | Low | Local application log |
| Demo seed result | Demo seed logged as info, with created or unchanged | Low | Local application log |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Forecast success when the database is available | Forecast month reads and writes complete without a database failure | Local development session |
| Month status when the database is available | The batched month-status read returns status for the requested projects and months | Local development session |
| Write integrity | A failed forecast save leaves the previous draft and writes no audit entry | Each write |

## Logs & Tracing

Structured logs stay in the existing application logger. Each forecast read or write error log includes `projectId`, `month`, `actorUserId`, the action, and the outcome. A month-status database failure is logged and is not reported as Not started. Log entries omit session secrets, password hashes, Gemini credentials, the demo password, note text, and skills text. [NFR5.5, NFR5.6, NFR8.1]

No new log aggregator or tracing service is added. The audit trail records a successful forecast change. A failed save writes no audit entry. [NFR5.1, NFR5.7]

## Dashboards

No new dashboard. The local application log is the operator view of forecast failures.
