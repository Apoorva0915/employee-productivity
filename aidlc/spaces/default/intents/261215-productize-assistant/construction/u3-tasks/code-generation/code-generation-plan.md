# Code Generation Plan — u3-tasks

**Unit:** U3 `u3-tasks` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit/API; existing suite stays green)  
**Stories:** US2.1–US2.2, US5.1–US5.2 (task UI + C7), US3.1 (banner host)  
**Contracts:** C2 Task API, C7 Authorize (consumer), C8 Task query port

## Summary

- Unit: u3-tasks  
- Files touched (est.): ~15–25 under `src/app/api/tasks`, `src/lib/tasks`, `src/app/tasks`, components  
- Schema: existing Prisma `Task` (additive index only if missing on `userId`)  
- Tests: CRUD, empty list, overdue UTC, authorize on `subjectUserId`, manager mutate deny, C8 helpers, picker uses reportees

## Scope

Harden brownfield TaskManagement to product contracts:

- Every task HTTP path: session + C7 `authorize` before data (BR3.7)
- List query param **`subjectUserId`** (C2) — stop open `userId` override
- Create always owns to session user (ignore client owner) (NFR4.3 / BR3.1)
- Overdue derived (start-of-today UTC) on list responses as `overdue` boolean (BR3.2 / C2)
- Owner edit / complete / delete; manager read-only (BR3.4–BR3.6)
- Export C8: `listTasksForUser`, `listPendingOverdue` (alias/wrap existing repo helpers)
- Tasks UI: AppShell, inline edit, reportees picker (`GET /api/org/reportees`), banner host for U4
- Remove / stop calling full-directory `/api/users` from tasks picker (BR3.8)

**Brownfield baseline:** `src/app/api/tasks/route.ts`, `src/app/api/tasks/[id]/route.ts`, `src/lib/tasks/repository.ts`, `src/app/tasks/page.tsx`, `TaskList` / `UserPicker` / `ReminderBanner`, `src/lib/dates.ts`.

**Out of scope:** Auth/org (U2), digest send (U4/U5), summaries (U6), health/logger impl (U7), Cognito IaC.

## Assumptions

None beyond contracts and functional-spec already approved.

## Implementation steps

- [x] **Step 1 — Project structure / config skeleton**  
  Confirm `src/lib/tasks/` holds repository + C8 exports + overdue mapper; no new env secrets for U3.  
  *Traces:* NFR3.1–NFR3.5, infra-spec

- [x] **Step 2 — Verify test runner**  
  Confirm unit-scoped command from `unit-test-instructions.md`; baseline `npm test` green.  
  *Traces:* NFR3.8

- [x] **Step 3 — Data model (Prisma)**  
  Verify `Task` model + `userId` index; add additive index migration only if absent. No overdue status column.  
  *Traces:* NFR2.1–NFR2.2, entities.md, BR3.2

- [x] **Step 4 — Data model tests (test-after)**  
  Schema/index assertions or covered via repository mocks.  
  *Traces:* Testing Posture

- [x] **Step 5 — Repository / C8**  
  Keep CRUD helpers; export `listTasksForUser` (= list by user) and `listPendingOverdue` (wrap/rename `findOverduePendingForUser`). Add response mapper attaching `overdue` for pending + dueDate < start-of-today UTC. Remove or isolate `listUsersExcept` from tasks UI path (do not use for picker).  
  *Traces:* C8, BR3.2–BR3.3, NFR1.4–NFR1.5, NFR4.7

- [x] **Step 6 — Repository / C8 tests (test-after)**  
  Overdue projector cases; C8 filter by userId; empty list [].  
  *Traces:* unit-test-instructions

- [x] **Step 7 — TaskAuthorizeGate + validation**  
  Zod for create/patch (`title` min 1 after trim, optional dueDate); helper that calls U2 `authorize` for read/mutate and maps deny → 401/403 problem+json with empty body.  
  *Traces:* BR3.1, BR3.7, NFR4.1–NFR4.5, C7

- [x] **Step 8 — Authorize/validation tests (test-after)**  
  Blank title 422; authorize deny mapping.  
  *Traces:* unit-test-instructions

- [x] **Step 9 — Task HTTP APIs (C2)**  
  Harden `GET/POST /api/tasks`, `PATCH/DELETE /api/tasks/{id}`, `POST /api/tasks/{id}/complete`:  
  - GET uses `subjectUserId` (not open `userId`); authorize read then list  
  - POST binds owner to session only  
  - Mutate paths authorize mutate vs task owner; manager → 403  
  - Problem details; empty list → 200 `{ tasks: [] }`  
  - Include `overdue` on task JSON  
  *Traces:* C2, WF1–WF3, BR3.1–BR3.7, NFR1.1–NFR1.3

- [x] **Step 10 — API tests (test-after)**  
  Extend `api.test.ts` / colocated: self CRUD; peer 403 no payload; manager read allow / mutate deny; empty list; overdue flag.  
  *Traces:* NFR4.2–NFR4.5, unit-test-instructions

- [x] **Step 11 — Tasks UI**  
  Update `/tasks`: AppShell; create/list/inline edit/complete/delete for self; picker from `/api/org/reportees` (empty state OK); fetch tasks with `subjectUserId`; hide mutate controls when viewing reportee; banner region → U4 in-app reminders with same subject (degrade empty). Prefer API `overdue` when present.  
  *Traces:* US2.x, US5.x, US3.1, BR3.8–BR3.9, S2/S3

- [x] **Step 12 — Frontend tests (test-after)**  
  Component/smoke: empty list UI; picker empty; overdue badge; mutate controls hidden for non-self view where practical.  
  *Traces:* Testing Posture frontend layer

- [x] **Step 13 — Lint + unit-scoped + full suite**  
  Unit-scoped vitest + `npm test` green; `npm run lint` / `npm run build` as available.  
  *Traces:* NFR3.8, NFR5.5, project Mandated lint

- [x] **Step 14 — Documentation / traceability**  
  Write `code-summary.md`, `source-manifest.json`, `traceability.json`.  
  *Traces:* stage completion

## Story → step map

| Story / AC | Plan steps |
|------------|------------|
| AC2.1.1–AC2.1.3 | 5–7, 9–11 |
| AC2.2.1–AC2.2.3 | 7, 9–11 |
| AC5.1.1–AC5.1.3 / AC5.2.1–AC5.2.2 (task UI) | 7, 9–11 |
| AC3.1.x (banner host) | 11 |
| C8 for U4/U6 | 5–6 |

## Explicit non-changes

- Do not reimplement authorize, session, or org schema (U2).  
- Do not implement digest send or ReminderRun (U4/U5).  
- Do not change U1 chrome tokens or U7 health.  
- Do not add Redis/CDN/task microservice.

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
