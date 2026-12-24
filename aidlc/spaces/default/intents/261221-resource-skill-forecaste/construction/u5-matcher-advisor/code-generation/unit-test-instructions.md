# Unit Test Instructions — u5-matcher-advisor

## Framework

Vitest, colocated with the matcher and advisor services, matcher and advisor routes, and the advisor screen. The existing runner is already configured. Verify it before the first test of this unit. `*.component.test.tsx` files use jsdom; the other files in this command use the Node environment.

## How to run THIS UNIT’s tests

```bash
npx vitest run src/lib/forecaster/matcher.test.ts src/lib/forecaster/advisor.test.ts src/lib/forecaster/advisor-store.test.ts src/app/api/forecaster/matcher-advisor-routes.test.ts src/app/api/forecaster/matcher-latency.test.ts src/app/advisor/advisor.component.test.tsx
```

## Coverage targets

The team keeps the existing suite green and sets no numeric coverage floor. The feature-scope 80% line-coverage floor is checked by Build and Test on the full suite.

## Mocking

Mock Prisma for advisor runs, decisions, and the AI log. Mock the existing session and the access module. Mock `listActiveProjects`, `listLatestSubmitted`, and `listAdjacency` at the matcher boundary. Mock the Gemini draft function. Do not call live Gemini. Do not run the demo seed. The latency check uses in-memory fixtures at about 50 projects, 3 months, and about 10 rows per month.

## Test data

Use in-memory fixtures for Phoenix, a second active project, one inactive project, a Project Manager, a Management user, a System Admin, and a user with no forecaster persona. Use forecast window months January, February, and March 2027 when the test clock is 2026-12-23 in Asia/Kolkata. Use the seeded adjacency pairs when a Reskill case needs them.

## Suggested cases

- Redeploy is preferred over Reskill, Unclassified, and Hire
- A directed adjacency pair is labelled Reskill with effort and difficulty
- Each unit of absolute change is one person, and identical pairings are grouped
- Inactive projects and drafts are omitted
- The same submitted input returns the same matcher result
- Management and System Admin receive the matcher; a Project Manager receives 403
- A successful draft is labelled for review
- Personal data in an edited draft returns 400 and stores nothing
- A sixth advisor run in 10 minutes returns 429 and starts no Gemini call
- A later decision, or a decision on a run that is not pending review, returns 409
- Gemini failure leaves the matcher usable
- The matcher latency check records 20 HTTP 200 responses and fails if p95 is 2000 milliseconds or more
- The advisor screen shows loading, empty, error with Retry, and drafting as distinct states
