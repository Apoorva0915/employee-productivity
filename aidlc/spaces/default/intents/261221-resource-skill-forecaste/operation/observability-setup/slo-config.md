# SLO Configuration

**Upstream:** `performance-design`, `security-design`, `reliability-design`, `monitoring-design`, and `infrastructure-specification`.

## Window

There is no 30-day production window. The measurement window is the local development or production-style session, plus the local p95 checks in `npm test`. [Q2] `infrastructure-specification` keeps delivery local.

## SLIs and SLOs

| SLI | SLO | Window | Source |
|---|---|---|---|
| Local availability | `GET /api/health` returns `database` true for a healthy local session | Local session | `GET /api/health` |
| Access decision latency | 95 percent of access decisions complete in under 500 milliseconds | Local session and `npm test` | `u1-access-personas` `performance-design` |
| Users & roles and Audit & AI log latency | 95 percent of those reads complete in under 1 second | Local session and `npm test` | `u1-access-personas` `performance-design` |
| Projects, baseline, and technology latency | 95 percent of those reads complete in under 1 second, with about 50 projects | Local session and `npm test` | `u2-projects-baseline` `performance-design` |
| Forecast month, write, and month-status latency | 95 percent of those operations complete in under 1 second | Local session and `npm test` | `u3-monthly-forecast` `performance-design` |
| Tracker, org report, and CSV latency | 95 percent of successful HTTP 200 responses return in under 2 seconds at about 50 projects, 3 months, and about 10 rows, with the matcher registered | Local check: 20 requests per route; fail if p95 is 2000 milliseconds or more | `u4-tracker-report` `performance-design` and `monitoring-design` |
| Matcher latency | 95 percent of successful HTTP 200 matcher responses return in under 2 seconds at that volume | Local check: 20 matcher requests; fail if p95 is 2000 milliseconds or more | `u5-matcher-advisor` `performance-design` |
| Advisor timeout | A Gemini failure or timeout is reported as unavailable within 30 seconds, and the matcher stays usable | Each advisor run | `u5-matcher-advisor` `performance-design` |
| Read integrity | A failed load returns 503 and no data | Each failed read | `reliability-design` |
| Audit write integrity | A persona, ownership, or forecast change and its audit entry commit together | Each write | `u1-access-personas` and `u3-monthly-forecast` `monitoring-design` |

## Error budget

For the local p95 checks, the error budget is the 5 percent of successful requests allowed to exceed the latency target. The local check fails when p95 itself meets or exceeds the budget, which is stricter than counting the slow 5 percent after the fact.

Availability on the local session has no monthly percentage target. A health probe with `database` false is an immediate local failure, not a budget burn.

## Current local observation

`GET /api/health` returned `database` true at 2026-12-24T17:55:56Z. Build and Test recorded the U1–U5 latency checks as Met in Node.

## Assumptions & Open Questions

None.
