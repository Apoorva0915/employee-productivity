# Unit Test Instructions — u3-monthly-forecast

## Framework

Vitest, colocated with the forecast service, forecast routes, and the forecast month screen. The existing runner is already configured. Verify it before the first test of this unit.

## How to run THIS UNIT’s tests

```bash
npx vitest run src/lib/forecaster/forecast.test.ts src/lib/forecaster/forecast-seed.test.ts src/lib/forecaster/forecast-data-model.test.ts src/lib/forecaster/forecast-http.test.ts src/app/api/forecaster/forecast-routes.test.ts src/app/projects/forecast.component.test.tsx
```

## Coverage targets

The team keeps the existing suite green and sets no numeric coverage floor. The feature-scope 80% line-coverage floor is checked by Build and Test on the full suite.

## Mocking

Mock Prisma, the existing session, the access module, and the project activity provider. Do not call Gemini. Do not run the demo seed against a live database in these tests.

## Test data

Use in-memory fixtures for Phoenix, a Project Manager who owns Phoenix, a Project Manager who owns no project, a Management user, a System Admin, and a user with no forecaster persona. Use forecast window months January, February, and March 2027 when the test clock is 2026-12-23 in Asia/Kolkata.

## Suggested cases

- Opening a not-started month stores nothing
- A valid row save creates the draft and an audit entry together
- A release that would make headcount negative is refused
- A stale draft save returns 409 and keeps the saved draft
- Submitting the same draft twice returns the already submitted month
- Management can view a forecast and cannot change it
- An inactive project returns 404 for System Admin and no forecast data
- A database failure returns 503 and writes no audit entry
- Reseeding leaves the first-month submission unchanged
