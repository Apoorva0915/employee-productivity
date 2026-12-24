# Code Generation Plan — u1-access-personas

**Unit:** U1 `u1-access-personas` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit and API tests; existing suite stays green)  
**Stories:** US1.1, US1.2, US8.1, US8.2, US9.1, US10.1, US11.1  
**Contracts:** C1, C6, C10, C13  
**Upstream:** `unit-of-work.md`, `requirements.md`, `functional-spec.md`, `rules.md`, `entities.md`, `contract-summary.md`, `security-design.md`, `infrastructure-specification.md`.

## Summary

- Builds: Forecaster personas, ownership, audit log, landing, and shared navigation
- Touches: `prisma/`, `src/lib/forecaster/`, `src/app/api/forecaster/`, forecaster pages, existing sign-in and shared header
- Tests: About 30 Vitest unit and API tests for access, audit, landing, and forecaster screens
- Adds: 1 data-model element, ForecasterDemoSeed; see Assumptions

## Scope

Deliver access and personas inside the existing Employee Productivity Assistant:

- Optional Project Manager or Management persona beside the existing user
- Server-side page and project authorization
- Insert-only audit log
- Persona landing after password login, SSO, and registration
- Users & roles, Audit & AI log, Access denied, and temporary placeholders
- Shared forecaster UI and shared header links

**Out of scope:** Projects and baseline, monthly forecasting, tracker and org report, skill matcher, and advisor.

## Assumptions

- Step 3 adds `ForecasterDemoSeed` (`userId`, `seededAt`). NFR Design asks for this marker so a later demo seed can tell a demo user created by an earlier demo seed from an unrelated account that already used that email.

## Implementation steps

- [x] **Step 1 — Project structure and configuration**  
  Create `src/lib/forecaster/` for the access module. Document `FORECASTER_DEMO_PASSWORD` in `.env.example` without a value. Add `backups/` to `.gitignore`. Add the `db:seed-forecaster` script in `package.json`.  
  *Traces:* NFR2.7, NFR8.1, NFR9.1

- [x] **Step 2 — Verify the test runner**  
  Confirm the existing Vitest runner and record the unit-scoped command in `unit-test-instructions.md`.  
  *Traces:* NFR7.1

- [x] **Step 3 — Data model**  
  Add Prisma models `ForecasterPersona` (`userId`, `persona`, `displayName`, `updatedAt`), `ProjectOwnership` (`projectId`, `ownerUserId`, `updatedAt`), `AuditEntry` (`id`, `at`, `actorUserId`, `action`, `projectId`, `month`, `line`, `before`, `after`), and `ForecasterDemoSeed` (`userId`, `seededAt`). Add the indexes and the append-only audit triggers in a Prisma migration.  
  *Traces:* BR1.4, BR1.8, BR1.9, BR1.15, NFR2.7, NFR5.1

- [x] **Step 4 — Data model tests**  
  Test that the migration creates those tables and that the audit triggers refuse update, delete, and truncate.  
  *Traces:* BR1.9, NFR5.1

- [x] **Step 5 — Repository and access module**  
  Implement the access module: stored persona and role reads, `authorizePage`, `authorizeProject`, `landingPath`, `forecastWindow`, `appendAudit`, `listOwnedProjectIds`, `createOwnership`, and the contribution registry.  
  *Traces:* BR1.1–BR1.15, C6, C10, NFR2.1–NFR2.5

- [x] **Step 6 — Access module tests**  
  Test landing, authorization, persona changes, ownership, audit append, and fail-closed database failures.  
  *Traces:* US1.1, US1.2, US8.1, US8.2, US9.1

- [x] **Step 7 — API routes**  
  Add `GET /api/forecaster/access`, `GET /api/forecaster/users`, `PUT /api/forecaster/users/{userId}/persona`, `PUT /api/forecaster/projects/{projectId}/ownership`, `GET /api/forecaster/audit`, and `GET /api/forecaster/ai-log`. Extend password login, SSO, and registration so they follow `landingPath`.  
  *Traces:* C1, BR1.1, BR1.7, BR1.8, BR1.9

- [x] **Step 8 — API tests**  
  Test success and refusal responses for those routes.  
  *Traces:* US1.1, US8.1, US8.2, US9.1

- [x] **Step 9 — Screens**  
  Add Users & roles, Audit & AI log, Access denied, temporary placeholders, shared forecaster UI, and forecaster links in the existing header.  
  *Traces:* US1.1, US1.2, US8.1, US9.1, US10.1, US11.1, C13

- [x] **Step 10 — Screen tests**  
  Test header links, Users & roles, Audit & AI log, Access denied, and the temporary placeholders.  
  *Traces:* US1.1, US1.2, US8.1, US9.1, US10.1, US11.1

- [x] **Step 11 — Demo seed**  
  Implement `npm run db:seed-forecaster` for the four demo users.  
  *Traces:* BR1.15, NFR2.7

- [x] **Step 12 — Documentation and traceability**  
  Record the delivered code in `code-summary.md` and update `traceability.json`.  
  *Traces:* NFR7.1

## Story → step map

| Story | Steps |
|---|---|
| US1.1 Sign in and land | 5, 6, 7, 8, 9, 10 |
| US1.2 Access denied | 5, 6, 9, 10 |
| US8.1 Users & roles | 5, 6, 7, 8, 9, 10 |
| US8.2 Ownership | 3, 5, 6, 7, 8 |
| US9.1 Audit & AI log | 3, 4, 5, 6, 7, 8, 9, 10 |
| US10.1 Existing productivity features | 7, 9, 10 |
| US11.1 Loading, empty, and error states | 9, 10 |

## Explicit non-changes

- Existing employee and manager roles stay.
- No separate forecaster login.
- Later forecaster units are not built in this unit.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each layer, then write and run that layer's tests.",
  "scope": "feature",
  "test_strategy": "standard",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "We use classic test-after, matching the existing Vitest suite.\n\n- **Methodology**: test-after\n- **Methodology evidence**: Interview Q3 chose test-after. The repository still uses colocated Vitest tests beside routes, services, and components, with mocks for Prisma, sessions, narrative providers, and email. `code-quality-assessment.md` records 38 colocated test files and no coverage provider, and `technology-stack.md` records Vitest as the test runner.\n- **Ordering**: Implement each layer, then write and run that layer's tests.\n- Tooling: Vitest (`npm test`, which runs `vitest run`) with Testing Library. `*.component.test.tsx` and `*.ui.test.tsx` use jsdom; other tests use the Node environment. External services stay behind injectable mocks.\n- Coverage: we keep the existing suite green and set no numeric coverage floor. No coverage provider or threshold is configured. End-to-end and live-Postgres gates are not required yet.\n- Regression: existing task, reminder, digest, summary, and manager-to-reportee tests remain the baseline for keeping current productivity features working while the forecaster is added.\n- The org default for the `feature` scope adds an 80% line-coverage floor and CI execution before merge. The interview declined that floor and kept the no-floor, local-test posture."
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
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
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
  "input_sha256": "sha256:ae0c7d076fd5da1e81d9fbf16e5168fe408a834bb67f1c170d8083a6c19b05b7",
  "contract_sha256": "sha256:bac3f861ebe85affcaa383013d476b3cf2bd5703ab91eeba53ffc2461d648a48"
}
```
