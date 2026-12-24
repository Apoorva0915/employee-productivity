# Unit Test Instructions — u1-access-personas

## Framework

Vitest, colocated with the access module, forecaster routes, and forecaster screens.

## How to run THIS UNIT’s tests

```bash
npx vitest run src/lib/forecaster src/app/api/forecaster src/components/forecaster src/app/users src/app/audit src/app/denied
```

## Coverage targets

The team keeps the existing suite green and sets no numeric coverage floor. The feature-scope 80% line-coverage floor is checked by Build and Test on the full suite.

## Mocking

Mock Prisma and the existing session. Do not call Gemini.

## Test data

Use in-memory fixtures for a Project Manager, a Management user, a System Admin, and a user with no forecaster persona.

## Suggested cases

- Persona landing and an allowed return path
- Denied forecaster page
- Persona change and ownership reassignment
- Insert-only audit
- Fail-closed database failure
