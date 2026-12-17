# Test Results

**Stage:** build-and-test  
**When:** 2026-12-15 (local)  
**Strategy:** Minimal  

## Build

| Command | Exit | Result |
|---------|------|--------|
| `npm run build` | 0 | Success — Prisma generate + Next.js 15 production build; 20 routes compiled |

## Unit tests

| Command | Exit | Result |
|---------|------|--------|
| `npm test` (`vitest run`) | 0 | **11 files / 29 tests passed** (~11s) |

### Files

- `src/lib/data-model.test.ts` (2)
- `src/lib/dates.test.ts` (4)
- `src/lib/auth/service.test.ts` (3)
- `src/lib/reminders/service.test.ts` (3)
- `src/lib/summaries/service.test.ts` (3)
- `src/lib/tasks/repository.test.ts` (6)
- `src/app/api/api.test.ts` (4)
- `src/test/smoke.test.ts` (1)
- `src/components/TaskList.component.test.tsx` (1) — **jsdom**
- `src/components/ReminderBanner.component.test.tsx` (1) — **jsdom**
- `src/components/UserPicker.component.test.tsx` (1) — **jsdom**

Failures: none  
Skipped: none  
Coverage report: not required (poc / Minimal; no line-coverage floor)

## Other checks

- Integration / performance / security instruction files: not generated (Minimal)
- Live `docker compose` + migrate: not re-run in this stage (Docker may be unavailable); schema and migration SQL verified by unit tests

## Target Verification Matrix (final)

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|-----------|--------|----------|--------|----------|--------------|---------|
| BUILD-1 | build-instructions.md | `npm run build` exit 0 | exit 0; Next.js build succeeded | This file · Build section | build-and-test | Met |
| UNIT-1 | unit-test-instructions.md | Suite green | 11/11 files, 29/29 tests passed | This file · Unit tests; `npm test` | build-and-test | Met |
| NFR1-HEALTH | requirements.md > NFR1 | Health + structured logs | Health route + logger present; API test covers health JSON | `src/app/api/health/route.ts`, `src/lib/logger.ts`, `src/app/api/api.test.ts` | build-and-test | Met |
| NFR2-PG | requirements.md > NFR2 | PostgreSQL persistence | Prisma `provider = postgresql` + pgvector extension; migration SQL asserts tables | `prisma/schema.prisma`, `src/lib/data-model.test.ts` | build-and-test | Met |
| NFR3-STACK | requirements.md > NFR3 | Constrained stack | next, prisma/pg, langgraph, bedrock SDK in package.json | `package.json`, `src/lib/bedrock/langgraph.ts` | build-and-test | Met |
| CI-BEFORE-MERGE | Testing Contract | CI before merge | N/A — the plan runs no CI Pipeline | — | — | N/A |
