# Unit Test Instructions — u2-projects-baseline

## Framework

Vitest, colocated with the project catalog, forecaster project routes, and Projects screens. The existing runner is already configured. Verify it before the first test of this unit.

## How to run THIS UNIT’s tests

```bash
npx vitest run src/lib/forecaster/projects.test.ts src/lib/forecaster/project-seed.test.ts src/lib/forecaster/project-data-model.test.ts src/app/api/forecaster/projects-routes.test.ts src/app/projects
```

## Coverage targets

The team keeps the existing suite green and sets no numeric coverage floor. The feature-scope 80% line-coverage floor is checked by Build and Test on the full suite.

## Mocking

Mock Prisma, the existing session, and the access module. Mock the month-status contribution when a test needs a submitted or draft month. Do not call Gemini.

## Test data

Use in-memory fixtures for Phoenix, a Project Manager who owns Phoenix, a Project Manager who owns no project, a Management user, a System Admin, and a user with no forecaster persona.

## Suggested cases

- Projects list for an owner, Management, and a Project Manager who owns no project
- Another Project Manager's project returns 403
- Inactive or unknown project returns 404 for every persona, including System Admin, on the project route and the technologies route
- Baseline role totals and a group with no skills
- Absent month-status contribution shows Not started
- Demo seed does not duplicate or overwrite an existing Phoenix baseline
- Database failure returns 503 and is not shown as an empty list
