# Code Generation Plan — u7-ops

**Unit:** U7 `u7-ops` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (API + logger unit tests; existing suite stays green)  
**Stories:** US7.1 — AC7.1.1, AC7.1.2 (AC7.1.3 → u2-foundation)  
**Contracts:** C5 Health API

## Summary

- Builds: Next.js App Router hygiene for C5 health — probe timeout stays module-local so `next build` typecheck passes
- Touches: `src/app/api/health/route.ts` (and tests/docs if needed)
- Tests: existing U7 Vitest cases stay green; confirm with unit-scoped command + `npx next build`

## Loop-back context

Build and Test failed because `export const PROBE_TIMEOUT_MS` in the health route violates Next.js 15 route-module typing. Replay keeps prior C5/logger behaviour; this attempt only removes the illegal export (keep a non-exported `const`).

## Scope

Harden OpsFoundation for pilot operability:

- `GET /api/health` returns C5 JSON `{ status: "ok"|"degraded", database: boolean }` with HTTP **200**, including when the DB probe fails
- Bound the DB probe (**≤ 2 s**) so hung connections degrade instead of hanging
- Keep / strengthen structured JSON logging helper (`level`, `message`, `ts`; optional `requestId` / error meta)
- Document that `/api/health` must stay outside session middleware (U2 ownership for middleware exclude)

**Brownfield baseline:** `src/app/api/health/route.ts` and `src/lib/logger.ts` already exist; adjust in place (no duplicate modules).

**Out of scope:** SESSION_SECRET fail-closed (U2), CloudWatch/ALB, Prettier package install, changing `.env` / Prisma schema unless required for probe (prefer no schema change).

## Implementation steps

- [ ] **Step 1 — Verify test runner**  
  Confirm unit-scoped command from `unit-test-instructions.md` is runnable; baseline `npm test` green.  
  *Traces:* NFR3.5

- [ ] **Step 2 — Health route (C5 + NFR)**  
  Update `src/app/api/health/route.ts`:  
  - Probe via shared Prisma client (`SELECT 1` or equivalent)  
  - On success → `{ status: "ok", database: true }`, HTTP 200  
  - On failure/timeout → `{ status: "degraded", database: false }`, HTTP 200  
  - Enforce **≤ 2 s** probe budget (Promise.race / AbortSignal / client timeout)  
  - Never put secrets or raw driver errors in the JSON body  
  - Optional: structured warn/error log on probe failure (no secrets)  
  *Traces:* AC7.1.1, BR7.1–BR7.3, NFR1.1, NFR1.2, NFR1.4–NFR1.7, NFR4.1, C5

- [ ] **Step 3 — Structured logger**  
  Ensure `src/lib/logger.ts` emits one JSON line with at least `ts`, `level`, `message`; accept optional meta (e.g. `requestId`, `error`). Prefer non-throwing helper. Do not log secrets. Keep existing call sites working.  
  *Traces:* AC7.1.2, BR7.4–BR7.5, NFR1.3, NFR1.8–NFR1.12, NFR4.3

- [ ] **Step 4 — Session bypass note**  
  If middleware exists that would block unauthenticated `/api/health`, exclude that path (or add a short comment + code-summary note for U2 if middleware is not yet present).  
  *Traces:* NFR4.2, BR7.3, security-design

- [ ] **Step 5 — Unit tests (test-after)**  
  Extend/add Vitest coverage per `unit-test-instructions.md`: health ok, health degraded (mocked probe failure), health timeout/degraded edge, logger JSON shape + level/message, logger optional requestId.  
  *Traces:* Testing Posture, Construction Testing Standards

- [ ] **Step 6 — Lint + unit-scoped tests green**  
  Run unit-scoped vitest command and `npm test`; keep suite green. Run `npm run lint` if non-interactive config exists; otherwise note in code-summary.  
  *Traces:* NFR3.5, NFR5.5, project Mandated lint when CI exists

- [x] **Step 7 — App Router export hygiene (Build and Test loop-back)**  
  In `src/app/api/health/route.ts`, stop exporting `PROBE_TIMEOUT_MS` (module-local const only). Keep ≤2s probe behaviour. Re-run unit-scoped vitest and `npx next build` (stop `npm run dev` first if Prisma EPERM). Update `code-summary.md` with the fix note.  
  *Traces:* AC7.1.1, NFR1.2, next build / Build and Test

## Story → step map

| Story / AC | Plan steps |
|------------|------------|
| AC7.1.1 | Steps 2, 5, 7 |
| AC7.1.2 | Steps 3, 5 |
| AC7.1.3 | N/A — u2-foundation |

## Explicit non-changes

- Do not modify `.env`, `.env.example`, or Prisma schema unless the probe cannot run without it (prefer none).  
- Do not implement SSO, auth fail-closed, digests, or UI dashboards.  
- Do not add Winston/Pino or a separate ops microservice.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each applicable testable layer, then write and run that layer's tests before merge.",
  "scope": "classic",
  "test_strategy": "standard",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "We use classic test-after, matching the existing Vitest suite.\n\n- **Methodology**: test-after\n- **Methodology evidence**: Interview Q3 chose test-after; repo already uses colocated Vitest tests after implementation with mocks for Prisma/Bedrock/email.\n- **Ordering**: Implement each applicable testable layer, then write and run that layer's tests before merge.\n- Tooling: Vitest + Testing Library + jsdom for components; injectable mocks for external services.\n- Coverage: no numeric floor affirmed for classic; keep the existing suite green. E2E / live-Postgres gates are not required yet."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:b874daf41952a4c4f767f252cd835fbb62587a4736144bbbf8e526dcd2b36fdb",
  "contract_sha256": "sha256:b8c499e5b19a886b1cd4a76b050899b292a71d186cb598f2bae2c2f57967a4b8"
}
```
