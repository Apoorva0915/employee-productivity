# Unit Test Instructions — u7-ops

## Framework

- **Runner:** Vitest 3 (existing)  
- **Pattern:** API route tests in `src/app/api/api.test.ts` (or colocated `health` / `logger` test files); mock Prisma/`$queryRaw` and assert JSON  
- **Methodology:** test-after — adjust health/logger, then write/run tests

## How to run THIS UNIT’s tests

Exact unit-scoped command:

```bash
npx vitest run src/app/api/api.test.ts src/lib/logger.ts
```

If logger tests are colocated as `src/lib/logger.test.ts`, prefer:

```bash
npx vitest run src/app/api/api.test.ts src/lib/logger.test.ts
```

Also verify the wider suite before handoff:

```bash
npm test
```

## Coverage targets

- **Strategy:** Standard — health happy path + ≥2 edge/error cases (DB fail, timeout/degraded); logger happy path + ≥2 edges (error level, optional requestId / meta).  
- **Classic scope floor:** no numeric line-coverage floor; keep existing suite green.

## Suggested cases

| Module | Cases |
|--------|--------|
| Health `GET` | 200 + `{ status: "ok", database: true }` when probe succeeds |
| Health `GET` | 200 + `{ status: "degraded", database: false }` when probe throws |
| Health `GET` | 200 + degraded when probe exceeds timeout budget (mock slow reject) |
| Logger | Emits parseable JSON with `level` and `message` (and `ts`) |
| Logger | Includes `requestId` when provided in meta; does not throw |

## Mocking

- Mock `@/lib/db` / Prisma `$queryRaw` for health (existing `api.test.ts` pattern).  
- Spy `console.log` / `console.error` / `console.warn` for logger shape assertions.  
- Do not require live Postgres for unit-scoped tests.

## Isolation

Health tests must not require a real session cookie. Logger tests must not import auth/session modules.
