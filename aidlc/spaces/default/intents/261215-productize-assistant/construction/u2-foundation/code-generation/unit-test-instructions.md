# Unit Test Instructions — u2-foundation

## Framework

- **Runner:** Vitest 3 (existing)  
- **Pattern:** Colocated `*.test.ts` / extend `src/app/api/api.test.ts`; mock Prisma and OIDC  
- **Methodology:** test-after — implement each layer, then write/run its tests

## How to run THIS UNIT’s tests

Exact unit-scoped command:

```bash
npx vitest run src/lib/session.ts src/lib/auth src/lib/authorize.ts src/lib/org src/app/api/auth src/app/api/org
```

Prefer colocated test files when present:

```bash
npx vitest run src/lib/session.test.ts src/lib/auth src/lib/authorize.test.ts src/lib/org src/app/api/api.test.ts
```

Also verify the wider suite before handoff:

```bash
npm test
```

## Coverage targets

- **Strategy:** Standard — 5–8 tests per major module (session fail-closed, auth/lockout, authorize, org APIs) + happy path + ≥2 edge cases each.  
- **Classic scope floor:** no numeric line-coverage floor; keep existing suite green.

## Suggested cases

| Module | Cases |
|--------|--------|
| Session | Missing SESSION_SECRET refuses getSession / cookie create |
| Session | Present secret allows session read/write |
| Auth register | Password shorter than 8 → validation; no user |
| Auth register | Duplicate email → generic failure |
| Auth login | Valid credentials → session |
| Auth login | 5 failures in window → locked; 429 |
| Auth login | Failure outside window restarts count |
| authorize | Self read/mutate allow |
| authorize | Manager read reportee allow; mutate deny |
| authorize | Peer forbidden |
| authorize | admin allow only pilot_admin |
| Org API | Non-admin 403; admin list/assign/remove |
| Org reportees | Empty list when no edges (not full directory) |
| SSO (if stubbed) | Success links same email; cancel leaves unsigned-in |
