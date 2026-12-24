# Monitoring Design — u1-access-personas

**Upstream:** `observability-design.md`, `reliability-design.md`.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Access decision latency | Duration on the access-decision log entry | Under 500 milliseconds for 95 percent of requests | Access decisions stay responsive |
| Users & roles latency | Duration on the Users & roles log entry | Under 1 second for 95 percent of requests | Admin user reads stay responsive |
| Audit & AI log latency | Duration on the Audit & AI log entry | Under 1 second for 95 percent of requests | Admin reads stay responsive |
| Access failures | Existing application logger | Any database failure is visible | An operator can see fail-closed access |

Every access decision, every Users & roles read, and every Audit & AI log read writes its duration entry, including when the request is allowed.

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Access unavailable | Database failure or activity-provider failure logged as error | High | Local application log |
| Denied access | Denied access decision logged as warn | Low | Local application log |
| Refused persona change | Refused persona change logged as warn | Low | Local application log |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Access decision success when the database is available | Access decisions complete without a database failure | Local development session |
| Audit write integrity | A persona or ownership change and its audit entry commit together | Each write |

## Logs & Tracing

Structured logs stay in the existing application logger. Access log entries omit session secrets, password hashes, and Gemini credentials. No new log aggregator or tracing service is added. The audit trail is the durable record of persona and ownership changes.

## Dashboards

No new dashboard. Audit & AI log is the operator view of recorded changes.
