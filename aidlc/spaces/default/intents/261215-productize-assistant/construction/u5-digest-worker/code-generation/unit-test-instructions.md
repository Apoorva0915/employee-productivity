# Unit Test Instructions — u5-digest-worker

## Framework

- **Runner:** Vitest 3 (existing)  
- **Pattern:** Colocated `*.test.ts` under `src/lib/jobs` and `src/app/api/jobs`; mock `runDailyDigest`  
- **Methodology:** test-after

## How to run THIS UNIT’s tests

Exact unit-scoped command:

```bash
npx vitest run src/lib/jobs src/app/api/jobs
```

Also verify the wider suite before handoff:

```bash
npm test
```

## Coverage targets

- **Strategy:** Standard — 5–8 tests across gate + HTTP (happy path + ≥2 edge cases).  
- **Classic scope floor:** keep existing suite green.

## Suggested cases

| Module | Cases |
|--------|--------|
| Gate | Missing `X-Job-Token` → deny |
| Gate | Wrong token → deny |
| Gate | Unset/empty `DIGEST_JOB_TOKEN` → deny all |
| Gate | Valid token → allow |
| POST C6 | Deny paths → 401; C9 not called |
| POST C6 | Session cookie alone → 401 |
| POST C6 | Valid token + C9 ok → 202 `{ sent, skipped }` |
| POST C6 | C9 throws → 5xx problem+json |
