# Monitoring Design — u4-tracker-report

**Upstream:** `observability-design.md`, `reliability-design.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `logical-components.md`, `components.md`, `functional-spec.md`, `contract-summary.md`.

No new monitoring service is added. Tracker, report, and CSV routes write through the existing application logger. [Q2] [NFR5.5]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Org report latency | Elapsed milliseconds logged from route entry | Under 2 seconds for 95 percent of successful HTTP 200 responses, at about 50 projects, 3 months, and about 10 rows, with the matcher registered | The org report stays inside the stated budget. [NFR1.1, NFR1.5] |
| Tracker latency | Elapsed milliseconds logged from route entry | Under 2 seconds for 95 percent of successful HTTP 200 responses at that same volume | The tracker stays inside the same budget. [NFR1.2, NFR1.5] |
| CSV latency | Elapsed milliseconds logged from route entry | Under 2 seconds for 95 percent of successful HTTP 200 responses at that same volume | The export stays inside the same budget. [NFR1.2, NFR1.5] |
| Tracker, report, and CSV failures | Existing application logger | Any database failure, access-store failure, or registered matcher failure is visible | An operator can see a fail-closed read. [NFR5.2, NFR5.3] |

Each of these routes writes its elapsed-milliseconds entry, including when the request is allowed. A request that exceeds 2 seconds from route entry is logged as over budget. The local p95 check uses successful HTTP 200 responses only and excludes 503. The elapsed time includes authorization, any navigation-count work, reads, and matching. [NFR1.5]

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Reporting unavailable | Database failure, access-store failure, or registered matcher failure logged as error | High | Local application log |
| Denied tracker, report, or CSV request | Denied request logged as warn, with route, actorUserId, and status | Low | Local application log |
| Over-budget read | Elapsed time from route entry exceeds 2 seconds | Low | Local application log |
| Failed navigation count | Count provider failure logged, with no password | Low | Local application log |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Successful tracker, org-report, and CSV responses | 95 percent of HTTP 200 responses return in under 2 seconds from route entry at the reference volume, with the matcher registered. The local check in `npm test` issues 20 requests per route and fails if any route's p95 is 2000 milliseconds or more. | Local check at that volume |
| Read integrity | A failed load returns 503 and no data, and is not shown as an empty result | Each failed read |
| Empty matcher slot | The report still loads, and every filtered addition is Unclassified | Each report or CSV read while the slot is empty |

## Logs & Tracing

Structured logs stay in the existing application logger. Each failure log includes the route, `actorUserId`, and the outcome. A report or CSV log also includes the view and the selected filters when those values are present. An access-store failure during `authorizePage` is logged with outcome unavailable. Log entries omit session secrets, password hashes, Gemini credentials, note text, and skills text. A failed navigation count is logged and the log does not include a password. [NFR5.5, NFR5.6, NFR8.1]

No new log aggregator or tracing service is added. This unit writes no audit entry. [NFR5.1]

## Dashboards

No new dashboard. The local application log is the operator view of tracker, report, and CSV failures and over-budget reads.

## Assumptions & Open Questions

None.
