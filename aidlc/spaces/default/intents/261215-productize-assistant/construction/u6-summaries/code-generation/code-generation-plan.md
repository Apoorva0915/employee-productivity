# Code Generation Plan — u6-summaries

**Unit:** U6 `u6-summaries` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit/API; existing suite stays green)  
**Stories:** US4.1; US5.1 (summary views for authorized subject)  
**Contracts:** C4 Summaries, C7 Authorize (consumer), C8 Task query (consumer)

## Summary

- Unit: u6-summaries  
- Files touched (est.): ~10–16 under `src/app/api/summaries`, `src/lib/summaries`, `src/app/summaries`  
- Schema: **none** (WorkSummary is non-persisted; no Prisma migrations)  
- Tests: session+C7 on GET, zeros, C8 aggregate (no Task Prisma), Bedrock fail preserves counts, subjectUserId (not open userId), Zod 422, S4 pages + banner

## Scope

Harden brownfield summaries to product contracts:

- `GET /api/summaries/daily|weekly` (C4): session + C7 `authorize` before C8; query param **`subjectUserId`** (not open `userId`)
- Aggregate via C8 only: `completedCount` = completed in UTC window; `pendingCount` = all pending backlog; `overdueCount` = C8/U3 overdue (NFR performance-design table)
- NarrativePort: injectable Bedrock/LangGraph; on fail keep counts + `bedrockError: true` (AC4.1.3 / BR6.5)
- Response: flat C4 Summary shape (`completedCount`, `pendingCount`, `overdueCount`, `narrative?`, `bedrockError?`); optional list fields for S4 may remain additive
- S4 daily/weekly pages: `subjectUserId`, consume C4 counts, bedrockError banner, zeros empty state
- Zod validation for `subjectUserId` → 422 problem+json (NFR3.6 / infra review)

**Brownfield baseline:** `src/lib/summaries/service.ts` (Prisma Task bypass + open shape), `src/app/api/summaries/daily|weekly/route.ts` (open `userId`, `{ summary }` wrap), `src/app/summaries/daily|weekly/page.tsx`, `src/lib/summaries/service.test.ts`, related cases in `api.test.ts`.

**Out of scope:** Task CRUD (U3), digests (U4/U5), auth/org (U2), health/logger impl (U7), Bedrock account/IaC provisioning.

## Assumptions

- Step 7 (HTTP): legacy query param `userId` is **ignored** (never used as subject override); subject is `subjectUserId` if present and valid, else session user. Presence of `userId` alone does not 400 unless product later hardens further.
- Step 9 (API response): drop the brownfield `{ summary: … }` wrapper in favour of a flat C4 body; optional `completed` / `pending` list arrays may be kept additively for S4 if the UI still needs titles (not required by C4).

## Implementation steps

- [x] **Step 1 — Project structure / config skeleton**  
  Confirm `src/lib/summaries/` + API routes + S4 pages; document `BEDROCK_*` / `AWS_*` already in `.env.example` (no new cloud deps).  
  *Traces:* NFR3.1–NFR3.7, infra-spec, BR6.7

- [x] **Step 2 — Verify test runner**  
  Record unit-scoped command in `unit-test-instructions.md`; baseline `npm test` green.  
  *Traces:* Testing Contract runner_step

- [x] **Step 3 — Data model**  
  No Prisma / migration changes (WorkSummary non-persisted). Confirm no summary tables.  
  *Traces:* NFR2.1, scalability-design

- [x] **Step 4 — Data model tests (test-after)**  
  N/A — no schema; covered by aggregate/service tests.  
  *Traces:* Testing Posture

- [x] **Step 5 — SummaryAggregator + C8 wiring (repository/data access)**  
  Replace `prisma.task.findMany` with C8 `listTasksForUser` / overdue via C8 helpers; apply window rules for completed; pending = full backlog; overdue = shared UTC rule. Remove Prisma Task import from U6 modules.  
  *Traces:* C8, BR6.3–BR6.4, NFR1.4, NFR4.5

- [x] **Step 6 — Aggregator / C8 tests (test-after)**  
  Daily/weekly windows; zeros; overdue mapping; mock C8 (no prisma.task in U6).  
  *Traces:* unit-test-instructions

- [x] **Step 7 — SummaryAuthorizeGate + validation + NarrativePort (business logic)**  
  Zod for `subjectUserId`; call U2 `authorize` read (reuse `authorizeForSubject` pattern); deny → 403 problem+json with no summary payload; ignore legacy `userId`; injectable narrative client; on fail set `bedrockError` and keep counts.  
  *Traces:* BR6.1–BR6.2, BR6.5–BR6.6, NFR4.1–NFR4.4, NFR3.6, AC4.1.3

- [x] **Step 8 — Authorize / Narrative tests (test-after)**  
  401 anonymous; 403 peer; manager allow; empty subjectUserId → 422; Bedrock fail preserves counts; mock narrative ≤ budget.  
  *Traces:* unit-test-instructions

- [x] **Step 9 — Summary HTTP (C4)**  
  Align `GET /api/summaries/daily` and `weekly`: session + gate + flat C4 JSON; remove open `userId` honouring; shared handler helper if useful.  
  *Traces:* C4, WF1–WF2, NFR1.1–NFR1.3

- [x] **Step 10 — API tests (test-after)**  
  Self GET 200 counts; subjectUserId authorize; zeros; Bedrock degrade; no open userId override.  
  *Traces:* NFR4.1–NFR4.4, AC4.1.3

- [x] **Step 11 — Frontend S4 behaviour**  
  Daily/weekly pages: fetch with `subjectUserId`; render `completedCount` / `pendingCount` / `overdueCount` (and lists if present); bedrockError banner; zeros empty state (not error page).  
  *Traces:* WF3, US4.1, AC4.1.2–AC4.1.3, BR6.3

- [x] **Step 12 — Frontend tests (test-after)**  
  Source/contract smoke: pages use `subjectUserId`; banner testid present; counts fields referenced.  
  *Traces:* Testing Posture

- [x] **Step 13 — Environment / build**  
  Confirm Bedrock env vars documented; no secrets in source; Prettier on touched TS when configured; lint if non-interactive.  
  *Traces:* BR6.7, NFR4.6, project Mandated

- [x] **Step 14 — Unit-scoped + full suite**  
  Unit-scoped vitest + `npm test` green.  
  *Traces:* NFR5.5, classic floor

- [x] **Step 15 — Documentation / traceability**  
  Write `code-summary.md`, `source-manifest.json`, `traceability.json`.  
  *Traces:* stage completion

## Story → step map

| Story / AC | Plan steps |
|------------|------------|
| AC4.1.1 (counts + zeros) | 5–6, 9–12 |
| AC4.1.2–AC4.1.3 (narrative / bedrockError) | 7–12 |
| AC5.1.x summary subject views | 7–10 |
| C4 / C7 / C8 cutover | 5–10 |

## Explicit non-changes

- Do not reimplement authorize, session, or org schema (U2).  
- Do not own Task CRUD or C8 implementation (U3).  
- Do not change digests / C9 / C6 (U4/U5).  
- Do not add summary persistence or new IaC.  
- Do not change U1 chrome ownership or U7 health.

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
