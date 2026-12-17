# Unit Test Instructions — u1-app-shell

## Framework

- **Runner:** Vitest 3 + `@testing-library/react` + jsdom (existing)  
- **Pattern:** Colocated `*.component.test.tsx` next to shell components  
- **Methodology:** test-after — implement shell, then write/run tests

## How to run THIS UNIT’s tests

Exact unit-scoped command (runnable once shell test files exist):

```bash
npx vitest run src/components/shell
```

Also verify the wider suite still passes before handoff:

```bash
npm test
```

## Coverage targets

- **Strategy:** Standard — **5–8 tests per primary component** (`AppShell`, `AuthShell`, `PrimaryNav`, `SkipLink` as minimum set; Header/SessionActions covered via AppShell where sensible).  
- **Classic scope floor:** no numeric line-coverage floor; keep existing suite green.  
- **Happy path + ≥2 edge/error cases** per construction phase rules across the shell suite.

## Suggested cases

| Component | Cases |
|-----------|--------|
| AppShell | Renders skip link + main landmark; shows Admin nav only when `showAdminNav`; calls `onSignOut` on click; viewing slot empty when no children |
| AuthShell | No primary nav / sign-out; brand present; children in main |
| PrimaryNav | `aria-current` on active item; Admin omitted when false |
| SkipLink | Renders with `href`/`target` to `#main-content`; has `data-testid` |

## Mocking

- No Prisma/Bedrock/session mocks in shell tests.  
- Stub `onSignOut` with `vi.fn()`.  
- Use `next/link` mock if needed (existing project patterns).

## Isolation

Shell tests must not import `@/lib/**` domain modules. Prefer asserting render tree and callbacks only.
