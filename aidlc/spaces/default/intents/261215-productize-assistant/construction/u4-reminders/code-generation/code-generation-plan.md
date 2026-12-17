# Code Generation Plan — u4-reminders

**Unit:** U4 `u4-reminders` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit/API; existing suite stays green)  
**Stories:** US3.1–US3.2; US5.1 (reminder views for authorized subject)  
**Contracts:** C3 In-app reminders, C7 Authorize (consumer), C8 Task query (consumer), C9 Digest run port

## Summary

- Unit: u4-reminders  
- Files touched (est.): ~12–20 under `src/app/api/reminders`, `src/lib/reminders`, `src/lib/email`  
- Schema: existing Prisma `ReminderRun` (additive index only if day-idempotency needs it)  
- Tests: session+C7 on GET, empty items, C8 mapping, skip-empty digest, UTC-day idempotency, C9 export, legacy digest route removed, real EmailPort injectable

## Scope

Harden brownfield reminders/digest to product contracts:

- `GET /api/reminders` (C3): session + C7 `authorize` before C8; query param **`subjectUserId`** (not open `userId`)
- Map items `{ taskId, title, overdue }` via C8 only (BR4.3–BR4.4)
- Empty pending → `{ items: [] }` (BR4.3)
- Export C9 `runDailyDigest({ triggeredAt, jobId? })` → `{ sent, skipped }` (BR4.5–BR4.10)
- Real email via env SMTP / EmailPort; injectable sender for tests (BR4.6)
- ReminderRun only after successful send; UTC-day idempotency (BR4.9–BR4.10)
- **Delete** `POST /api/reminders/digest` (NFR4.4); no employee blast
- Optional cutover: keep `/api/reminders/in-app` only if same session+C7+`subjectUserId` controls

**Brownfield baseline:** `src/lib/reminders/service.ts`, `src/lib/email/service.ts`, `src/app/api/reminders/in-app/route.ts`, `src/app/api/reminders/digest/route.ts`, `src/lib/reminders/service.test.ts`, digest cases in `api.test.ts`.

**Out of scope:** Task CRUD (U3), job/cron HTTP privilege (U5/C6), auth/org (U2), summaries (U6), health/logger impl (U7), banner host UI (U3 already hosts).

## Assumptions

None beyond contracts and functional-spec / NFR design already approved (legacy digest HTTP = delete).

## Implementation steps

- [x] **Step 1 — Project structure / config skeleton**  
  Confirm `src/lib/reminders/` + `src/lib/email/`; document `SMTP_*` in `.env.example` (already present). No new cloud deps required.  
  *Traces:* NFR3.1–NFR3.7, infra-spec

- [x] **Step 2 — Verify test runner**  
  Record unit-scoped command in `unit-test-instructions.md`; baseline `npm test` green.  
  *Traces:* NFR3.10

- [x] **Step 3 — Data model (Prisma)**  
  Verify `ReminderRun` model; additive index for `(userId, channel, createdAt)` or day lookup only if needed. No Task schema changes.  
  *Traces:* NFR2.1–NFR2.2, BR4.10

- [x] **Step 4 — Data model tests (test-after)**  
  Covered via ReminderRunStore mocks / create-after-send tests.  
  *Traces:* Testing Posture

- [x] **Step 5 — ReminderProjector + C8 wiring**  
  Replace direct `findPending*` imports with C8 `listTasksForUser` / `listPendingOverdue`; map `{ taskId, title, overdue }` (not `id`).  
  *Traces:* C8, BR4.4, NFR4.9, NFR1.3

- [x] **Step 6 — Projector / C8 tests (test-after)**  
  Empty → []; overdue mapping; no Prisma Task in U4 module.  
  *Traces:* unit-test-instructions

- [x] **Step 7 — ReminderAuthorizeGate + validation**  
  Zod for `subjectUserId`; call U2 `authorize` read; deny → 403 problem+json with no items; missing session → 401.  
  *Traces:* BR4.1–BR4.2, NFR4.1–NFR4.3, C7

- [x] **Step 8 — Authorize/validation tests (test-after)**  
  401 anonymous; 403 peer; manager allow.  
  *Traces:* unit-test-instructions

- [x] **Step 9 — Reminder HTTP (C3) + retire blast**  
  Implement/align `GET /api/reminders`; remove open `userId`; delete `POST /api/reminders/digest` (+ update api tests). Optional alias `/in-app` only with same controls.  
  *Traces:* C3, WF1, WF3, NFR4.4, NFR1.1–NFR1.2

- [x] **Step 10 — API tests (test-after)**  
  Self GET; subjectUserId authorize; empty items; digest route gone (404 or not registered).  
  *Traces:* NFR4.1–NFR4.4

- [x] **Step 11 — DigestRunner (C9) + EmailPort**  
  Export `runDailyDigest`; skip zero pending; skip if ReminderRun email exists same UTC day; send via real EmailPort; create ReminderRun after success; per-user isolate; aggregate `{ sent, skipped }`.  
  *Traces:* C9, BR4.5–BR4.10, NFR1.4–NFR1.5, NFR1.8–NFR1.11

- [x] **Step 12 — Digest / EmailPort tests (test-after)**  
  Skip empty; idempotency; fail send → no ReminderRun; continue after per-user fail; mock sender ≤200 ms path.  
  *Traces:* unit-test-instructions, NFR1.4

- [x] **Step 13 — Frontend behavior**  
  No dedicated U4 page; ensure U3 banner host can call C3 path (`/api/reminders?subjectUserId=`). Coordinate minimal call-site update in tasks page if still on open `userId` / `/in-app`.  
  *Traces:* US3.1, BR3.9 host, NFR3.1

- [x] **Step 14 — Frontend / integration smoke tests (test-after)**  
  Where practical: banner fetch uses subjectUserId; empty items hide.  
  *Traces:* Testing Posture

- [x] **Step 15 — Lint + unit-scoped + full suite**  
  Unit-scoped vitest + `npm test` green; lint/build as available.  
  *Traces:* NFR3.10, NFR5.5

- [x] **Step 16 — Documentation / traceability**  
  Write `code-summary.md`, `source-manifest.json`, `traceability.json`.  
  *Traces:* stage completion

## Story → step map

| Story / AC | Plan steps |
|------------|------------|
| AC3.1.1–AC3.1.2 (in-app) | 5–10, 13 |
| AC3.2.1–AC3.2.3 (digest / no blast) | 9–12 |
| AC5.1.x reminder subject views | 7–10 |
| C9 for U5 | 11–12 |

## Explicit non-changes

- Do not reimplement authorize, session, or org schema (U2).  
- Do not own Task CRUD or C8 implementation (U3).  
- Do not add C6 privileged job HTTP (U5).  
- Do not change U1 chrome or U7 health.  
- Do not keep open session digest blast.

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
