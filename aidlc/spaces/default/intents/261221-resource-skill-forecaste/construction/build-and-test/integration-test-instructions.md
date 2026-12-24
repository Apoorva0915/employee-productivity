# Integration Test Instructions

## Framework

Vitest. Route tests mock Prisma, the session, and outbound Gemini. Component tests use jsdom. This is integration evidence in Node and a DOM emulator, not a real browser engine.

## Setup

```bash
npm install
```

No live PostgreSQL is required for the colocated route and component tests. External services stay behind injectable mocks.

## How to run

Full suite, including existing productivity regression tests:

```bash
npm test
```

Unit-scoped commands, run once each:

```bash
npx vitest run src/lib/forecaster src/app/api/forecaster src/components/forecaster src/app/users src/app/audit src/app/denied
npx vitest run src/lib/forecaster/projects.test.ts src/lib/forecaster/project-seed.test.ts src/lib/forecaster/project-data-model.test.ts src/app/api/forecaster/projects-routes.test.ts src/app/projects
npx vitest run src/lib/forecaster/forecast.test.ts src/lib/forecaster/forecast-seed.test.ts src/lib/forecaster/forecast-data-model.test.ts src/lib/forecaster/forecast-http.test.ts src/app/api/forecaster/forecast-routes.test.ts src/app/projects/forecast.component.test.tsx
npx vitest run src/lib/forecaster/report.test.ts src/lib/forecaster/report-csv.test.ts src/app/api/forecaster/tracker-report-routes.test.ts src/app/api/forecaster/report-latency.test.ts src/app/tracker/tracker.component.test.tsx src/app/report/report.component.test.tsx
npx vitest run src/lib/forecaster/matcher.test.ts src/lib/forecaster/advisor.test.ts src/lib/forecaster/advisor-store.test.ts src/app/api/forecaster/matcher-advisor-routes.test.ts src/app/api/forecaster/matcher-latency.test.ts src/app/advisor/advisor.component.test.tsx
```

The first command overlaps later files. After the full suite has already run, do not count those overlapping files twice.

## Key boundaries

- Access: session, persona landing, 401/403, users and audit
- Projects: ownership, inactive project 404, baseline reads
- Forecast: draft rows, submit, revise, Management read-only
- Tracker and report: submitted-only counts, CSV, matcher deadline
- Matcher and advisor: Management and System Admin only, personal-data refusal, rate limit, Gemini unavailable

## Coverage

The team keeps the existing suite green and sets no numeric coverage floor.

## Test data

Use the in-memory fixtures already in the unit tests. Do not run the demo seed against a live database from these tests. Do not call live Gemini.
