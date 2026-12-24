# Code Generation Plan — u3-monthly-forecast

**Unit:** U3 `u3-monthly-forecast` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit and API tests; existing suite stays green)  
**Stories:** US3.1, US3.2, US3.3, US3.4, US11.1  
**Contracts:** C3, C6, C7, C8, C10, C11  
**Upstream:** `unit-of-work.md`, `requirements.md`, `functional-spec.md`, `rules.md`, `entities.md`, `contract-summary.md`, `security-design.md`, `performance-design.md`, `infrastructure-specification.md`.

## Summary

- Builds: The forecast month, draft rows and notes, submit and revise, month status, and the first-month demo submission
- Touches: `prisma/schema.prisma`, a new Prisma migration, `src/lib/forecaster/`, `src/app/api/forecaster/projects/`, `src/app/projects/[projectId]/forecast/`, and `src/lib/forecaster/register-contributions.ts`
- Tests: About 40 Vitest unit, API, and screen tests for the forecast month, month status, and the demo submission

## Scope

Deliver monthly forecasting inside the existing Employee Productivity Assistant:

- Open a project-month, including a not-started month that stores nothing until the first successful write
- Add, edit, and remove draft rows, and save a month note
- Submit a draft and revise a submitted month
- Role tiles for Current, this month's change, and After
- Month status for Projects and Project baseline, including net change
- Latest submitted forecasts for later units
- Demo submission of the first forecast-window month for Project Phoenix

**Out of scope:** Creating a project, editing a baseline, the submission tracker, the org report, the skill matcher, and the advisor.

## Assumptions

- Step 3 changes `prisma/schema.prisma`. That file was already in the project. The work cannot store forecast versions and rows without the new models.
- Step 3 adds a partial unique index so a project-month has at most one draft. `entities.md` requires that constraint. The index is how PostgreSQL keeps it.
- Step 5 locks the draft row inside the submit transaction so a second submit of the same draft cannot create another Final version. `infrastructure-specification.md` requires that lock. Default isolation and the revision check alone do not stop two Final versions.

## Implementation steps

- [x] **Step 1 — Project structure**  
  Add the forecast service under `src/lib/forecaster/` and replace the forecast month placeholder. Leave `.env`, `.env.example`, `.gitignore`, `README.md`, and `AGENTS.md` unchanged.  
  *Traces:* NFR9.1, BR3.19

- [x] **Step 2 — Verify the test runner**  
  Confirm the existing Vitest runner and record the unit-scoped command in `unit-test-instructions.md`.  
  *Traces:* NFR7.1

- [x] **Step 3 — Data model**  
  Add Prisma model `ForecastVersion` with `id`, `projectId`, `month`, `version`, `status` (`DRAFT` or `FINAL`), `note`, `submittedBy`, `submittedAt`, and `revision`. Add Prisma model `ForecastRow` with `id`, `forecastVersionId`, `role`, `technologyId`, `skills`, `change`, `probability`, and `reason`. Add a unique constraint on `projectId`, `month`, and `version`. Add an index on `projectId` and `month`. Add a partial unique index so one project-month has at most one `DRAFT`. Add `createdAt` and `updatedAt` on both models as the technical timestamps those rows need. Apply the change with a Prisma migration, not `db:push`.  
  *Traces:* BR3.1, BR3.8, BR3.9, BR3.11, NFR1.3, entities.md

- [x] **Step 4 — Data model tests**  
  Test that the migration creates those tables, the unique project-month-version constraint, at most one draft per project-month, and the row fields.  
  *Traces:* BR3.2, BR3.8, BR3.9

- [x] **Step 5 — Forecast service**  
  Implement opening a month, adding, editing, and removing rows, saving a note, submit, and revise. Opening a not-started month stores nothing. The first successful write creates the draft. A revision draft is what the forecast month shows. Submit locks the draft row in the transaction, records the submitter and time, and a second submit of the same draft returns the already submitted month. Revise copies the latest submitted version into one draft. A stale revision returns 409. A release that would make headcount negative is refused. Personal data in the note or skills is refused. Each successful change and its audit entry succeed or fail together. Register `listLatestSubmitted`, `listMonthStatuses`, the month-status provider, and the demo seed contributor. A month-status database failure rejects the call and is logged.  
  *Traces:* BR3.1–BR3.15, C8, C11, NFR2.4–NFR2.6, NFR5.1–NFR5.4

- [x] **Step 6 — Forecast service tests**  
  Test a not-started open, a valid row save, a negative-headcount refusal, a stale revision, a repeated submit, a second revise, month status including net change, and a failed save that writes no audit entry.  
  *Traces:* US3.1, US3.2, US3.3, US3.4, BR3.7, BR3.8, BR3.11, BR3.14

- [x] **Step 7 — API routes**  
  Add `GET /api/forecaster/projects/{projectId}/forecast/{month}`, `POST .../rows`, `PUT` and `DELETE .../rows/{rowId}`, `PUT .../draft`, `POST .../submit`, and `POST .../revise`. Each route asks the activity provider first and returns 404 with no payload for an inactive or unknown project, for every persona including System Admin, before `authorizeProject`. A read uses view. A write uses edit. Management can view and cannot write. A caller with no forecaster persona receives 403. An unauthenticated request returns 401. A database failure returns 503 and writes no audit entry.  
  *Traces:* C3, BR3.10, NFR2.1–NFR2.7, NFR5.2

- [x] **Step 8 — API tests**  
  Test a successful open, 401, 403 for Management and another Project Manager, 404 for System Admin on an inactive project, 409 for a stale save, 400 for personal data, and 503.  
  *Traces:* US3.1, US11.1, AC3.3.4, NFR2.2, NFR2.7

- [x] **Step 9 — Forecast month screen**  
  Replace the forecast month placeholder. Show loading, empty, and error with Retry as distinct states. Show role tiles, the note, rows, submit, and revise. Management sees the month read-only. Removing a row asks for confirmation that names the row. Leaving with unsaved input warns first. Show skills and notes as text. Add `data-testid` attributes to interactive controls.  
  *Traces:* US3.1–US3.4, US11.1, BR3.4, BR3.6, BR3.12, BR3.16–BR3.18, NFR3.1, NFR4.1

- [x] **Step 10 — Screen tests**  
  Test the editor view, the Management read-only view, the empty month, a failed load, a removal confirmation, and a note shown unchanged.  
  *Traces:* US3.1, US3.2, US11.1

- [x] **Step 11 — Demo submission**  
  Register the forecast seed contribution. After Project Phoenix and its ownership exist, submit the first forecast-window month with +1 Java Developer, +1 React Developer, +1 QA on Manual Testing, and −1 .NET Developer. The other two window months stay not started. A second seed leaves that submission unchanged and does not move it. The seed runs only when `FORECASTER_DEMO_PASSWORD` is set, and it does not log a password.  
  *Traces:* BR3.15, NFR5.4, NFR5.6

- [x] **Step 12 — Seed tests**  
  Test that the first seed submits the first window month and that a second seed leaves that submission unchanged.  
  *Traces:* BR3.15, NFR5.4

- [x] **Step 13 — Documentation and traceability**  
  Write `code-summary.md` and `traceability.json` for this unit's stories, rules, and NFRs.  
  *Traces:* US3.1, US3.2, US3.3, US3.4, US11.1, NFR1.1, NFR2.2, NFR5.2

## Story traceability

| Story | Steps |
|---|---|
| US3.1 | 5, 6, 7, 8, 9, 10 |
| US3.2 | 5, 6, 7, 9, 10 |
| US3.3 | 5, 6, 7, 8, 9 |
| US3.4 | 5, 6, 7, 9 |
| US11.1 | 8, 9, 10 |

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