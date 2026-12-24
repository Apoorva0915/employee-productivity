# Load Test Plan

**Upstream:** `performance-requirements`, `scalability-requirements`, `performance-design`, `scalability-design`, and `dashboards`.

## Target

The local production-style Next.js process on `http://localhost:3000`, with Compose PostgreSQL. There is no staging or production load environment. [Q1]

Reference volume from `scalability-requirements`: about 50 projects, about 100 users, three window months, about 10 rows per project-month, about 10,000 audit entries.

## Traffic

Local interactive use. No requests-per-second target was approved. [Q3]

## Latency targets

Use the approved p95 targets from `performance-requirements`. p95 of 20 samples is the 19th sorted value. [Q2]

| Target | Budget |
|---|---|
| Access decision | p95 under 500 ms |
| Users & roles, Audit & AI log | p95 under 1 s |
| Projects, baseline, technology list | p95 under 1 s |
| Forecast month, writes, month status | p95 under 1 s |
| Tracker, org report, CSV, matcher | p95 under 2 s at the reference volume |
| Advisor unavailable | within 30 s |

## Method

1. Re-run the Node p95 checks named by `dashboards.md` and Build and Test:
   `npx vitest run src/app/api/forecaster/access-latency.test.ts src/app/api/forecaster/projects-latency.test.ts src/app/api/forecaster/forecast-latency.test.ts src/app/api/forecaster/report-latency.test.ts src/app/api/forecaster/matcher-latency.test.ts`
2. Re-run `src/lib/forecaster/advisor.test.ts` for the 30-second unavailable target.
3. Sample `GET /api/health` and `GET /login` 20 times each on the running local server.

The Node checks mock catalog and forecast reads at the reference volume. They are the approved local measurement. A live signed-in report sample at 50 projects was not run: the local catalog currently has no seeded projects, and `FORECASTER_DEMO_PASSWORD` is unset, so the demo seed was not run.

## Bottlenecks

PostgreSQL reads, the matcher on the report path, and the Gemini advisor call. [Q4] `performance-design` keeps those paths in-process.

## Auto-scaling

Not applicable. One local process. No auto-scaling group.

## Assumptions & Open Questions

None.
