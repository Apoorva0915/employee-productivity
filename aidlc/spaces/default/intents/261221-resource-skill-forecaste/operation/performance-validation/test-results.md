# Test Results

**Upstream:** `performance-requirements`, `scalability-requirements`, `performance-design`, `scalability-design`, and `dashboards`.

## Verdict

**Pass** for the approved local p95 checks and the live health and login samples. The Node checks use mocked reads at the reference volume. They are not a live-Postgres 50-project load test.

## Node p95 checks

Command:

```text
npx vitest run src/app/api/forecaster/access-latency.test.ts src/app/api/forecaster/projects-latency.test.ts src/app/api/forecaster/forecast-latency.test.ts src/app/api/forecaster/report-latency.test.ts src/app/api/forecaster/matcher-latency.test.ts
```

Result: 5 files, 9 tests passed. Each test keeps p95 of 20 HTTP 200 samples under its budget. [Q2]

| Check | Budget | Result |
|---|---|---|
| Access decision | p95 under 500 ms | Pass |
| Users and audit | p95 under 1000 ms | Pass |
| Projects and baseline | p95 under 1000 ms | Pass |
| Technology list | p95 under 1000 ms | Pass |
| Forecast month | p95 under 1000 ms | Pass |
| Forecast writes | p95 under 1000 ms | Pass |
| Month-status project list | p95 under 1000 ms | Pass |
| Tracker, report, and CSV | p95 under 2000 ms | Pass |
| Matcher | p95 under 2000 ms | Pass |

## Advisor timeout

`npx vitest run src/lib/forecaster/advisor.test.ts`: 11 tests passed. Mocked Gemini failure and timeout report the draft unavailable.

## Live local samples

Measured on the running `npm start` process at 2026-12-24T18:15:28Z. p95 is the 19th of 20 sorted samples.

| Endpoint | Samples | p95 | Max | Result |
|---|---|---|---|---|
| `GET /api/health` | 20 | 19.9 ms | 24.3 ms | Pass. Body `{"status":"ok","database":true}` |
| `GET /login` | 20 | 5.6 ms | 6.1 ms | Pass. HTTP 200 |

No request failed.

## Throughput

No RPS target was approved. [Q3] The live samples were sequential.

## Bottlenecks observed

None on this run. Health and login stayed well under one second. The Node p95 checks stayed inside the approved budgets. [Q4]

## Auto-scaling

Not applicable on the local process.

## Live 50-project report

Not run. The local catalog has no seeded projects, and the demo seed was not run because `FORECASTER_DEMO_PASSWORD` is unset.

## Assumptions & Open Questions

None.
