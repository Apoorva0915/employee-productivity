# Monitoring Design — u2-projects-baseline

**Upstream:** `observability-design.md`, `reliability-design.md`, `performance-design.md`.

No new monitoring service is added. Project routes write through the existing application logger. [Q2] [NFR5.5]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Projects latency | Duration on the Projects log entry | Under 1 second for 95 percent of requests, with about 50 projects | The project list stays responsive. [NFR1.1] |
| Project baseline latency | Duration on the Project baseline log entry | Under 1 second for 95 percent of requests | Opening a baseline stays responsive. [NFR1.1] |
| Technology list latency | Duration on the technology-list log entry | Under 1 second for 95 percent of requests | The technology catalog stays responsive. [NFR1.2] |
| Project read failures | Existing application logger | Any database failure is visible | An operator can see a fail-closed project read. [NFR5.2] |

Each project route writes its duration entry, including when the request is allowed.

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Project read unavailable | Database failure or activity-provider failure logged as error | High | Local application log |
| Denied project request | Denied project request logged as warn, with operation, userId, projectId, and status | Low | Local application log |
| Demo seed result | Demo seed result logged as info, with created or unchanged record kind | Low | Local application log |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Projects success when the database is available | Projects, Project baseline, and the technology list complete without a database failure | Local development session |
| Seed integrity | A failed project seed rolls back the records that seed write created | Each seed run |

## Logs & Tracing

Structured logs stay in the existing application logger. A database failure logs operation and userId. A denied project request logs operation, userId, projectId, and status. Log entries omit session secrets, password hashes, Gemini credentials, and the demo password. [NFR5.6, NFR8.1]

No new log aggregator or tracing service is added. This unit writes no audit entry, so the audit trail is not the record of a project read. [NFR5.7]

## Dashboards

No new dashboard. The local application log is the operator view of project-read failures.
