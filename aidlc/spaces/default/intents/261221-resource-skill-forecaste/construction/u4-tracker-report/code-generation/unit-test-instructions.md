# Unit Test Instructions — u4-tracker-report

## Framework

Vitest, colocated with the reporting service, tracker and report routes, and the tracker and report screens. The existing runner is already configured. Verify it before the first test of this unit. `*.component.test.tsx` files use jsdom; the other files in this command use the Node environment.

## How to run THIS UNIT’s tests

```bash
npx vitest run src/lib/forecaster/report.test.ts src/lib/forecaster/report-csv.test.ts src/app/api/forecaster/tracker-report-routes.test.ts src/app/api/forecaster/report-latency.test.ts src/app/tracker/tracker.component.test.tsx src/app/report/report.component.test.tsx
```

## Coverage targets

The team keeps the existing suite green and sets no numeric coverage floor. The feature-scope 80% line-coverage floor is checked by Build and Test on the full suite.

## Mocking

Mock Prisma only where a projects-module or forecast read needs a store. Mock the existing session and the access module. Mock `listMonthStatuses` and `listLatestSubmitted` at the reporting boundary. Register a test matcher through `registerMatcher` when a case needs labels. Do not call Gemini. Do not run the demo seed. The latency check uses in-memory fixtures at about 50 projects, 3 months, and about 10 rows per month, with a registered matcher.

## Test data

Use in-memory fixtures for Phoenix, a second active project, one inactive project, a Project Manager, a Management user, a System Admin, and a user with no forecaster persona. Use forecast window months January, February, and March 2027 when the test clock is 2026-12-23 in Asia/Kolkata.

## Suggested cases

- Each active project shows Submitted with its version, Submitted · no change, Draft only, or Not started
- A draft-only month counts as not submitted
- The org report counts only the latest submitted version
- Monthly view with no month uses the first window month
- Combined role, technology, and project filters change every report figure
- With an empty matcher slot, every filtered addition is Unclassified
- A registered matcher is called on the full submitted set before filters
- A registered matcher failure, or a matcher that misses the remaining deadline, returns 503 and no report data
- CSV uses the same values as the screen, escapes a leading `=`, `+`, `-`, or `@`, and quotes commas, quotes, and newlines
- A Project Manager receives 403 and no tracker, report, or CSV
- A database failure returns 503 and is not shown as an empty result
- The navigation count is the number of active projects that have not submitted the first window month
- The latency check records 20 HTTP 200 responses per route and fails if p95 is 2000 milliseconds or more
