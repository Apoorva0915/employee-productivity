# Performance Test Instructions

## Local checks

The report, tracker, CSV, and matcher latency tests measure 20 in-process HTTP 200 responses at about 50 projects, 3 months, and about 10 rows per month. p95 is the 19th sorted sample and must stay under 2000 ms.

```bash
npx vitest run src/app/api/forecaster/report-latency.test.ts src/app/api/forecaster/matcher-latency.test.ts
```

These checks run in Node with mocked catalog and forecast reads. They are not a live-Postgres load test.

## Remaining local timing targets

Access, project reads, and forecast month reads have 500 ms or 1 second p95 targets. Measure them with 20 in-process HTTP 200 samples and the same p95 rule:

```bash
npx vitest run src/app/api/forecaster/access-latency.test.ts src/app/api/forecaster/projects-latency.test.ts src/app/api/forecaster/forecast-latency.test.ts
```

These checks run in Node with mocked session and catalog reads. They are not a live-Postgres load test. Do not lower the budget.

## Advisor timeout

Advisor unavailability must be reported within 30 seconds. The advisor unit tests cover Gemini failure and timeout with a mocked invoker.

## Later validation

`performance-validation` is later in this plan. Live production-like load against a deployed environment belongs there. Local latency tests still run here because they do not need a deployed environment.
