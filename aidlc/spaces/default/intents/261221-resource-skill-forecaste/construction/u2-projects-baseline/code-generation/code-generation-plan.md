# Code Generation Plan — u2-projects-baseline

**Unit:** U2 `u2-projects-baseline` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit and API tests; existing suite stays green)  
**Stories:** US2.1, US2.2, US11.1  
**Contracts:** C2, C6, C7, C10, C11  
**Upstream:** `unit-of-work.md`, `requirements.md`, `functional-spec.md`, `rules.md`, `entities.md`, `contract-summary.md`, `security-design.md`, `performance-design.md`, `infrastructure-specification.md`.

## Summary

- Builds: Projects, Project baseline, the technology catalog, and the project part of the demo seed
- Touches: `prisma/schema.prisma`, a new Prisma migration, `src/lib/forecaster/`, `src/app/api/forecaster/projects/`, `src/app/api/forecaster/technologies/`, `src/app/projects/`, and `src/lib/forecaster/register-contributions.ts`
- Tests: About 30 Vitest unit, API, and screen tests for projects, baseline, technologies, and the project seed
- Adds: Phoenix baseline skill text, which the design names as technology groups but does not spell; see Assumptions

## Scope

Deliver provided projects and baselines inside the existing Employee Productivity Assistant:

- Projects list for a Project Manager, Management, and System Admin
- Project baseline with the five role totals and each technology group
- Technology catalog and skill suggestions
- Demo seed for the twelve technologies, skill suggestions, directed adjacency, Project Phoenix, and its baseline, then the ownership ask
- Month status read from the forecast contribution, or Not started when that contribution is absent

**Out of scope:** Creating a project, editing a baseline, writing forecast rows, the submission tracker, the org report, the skill matcher, and the advisor.

## Assumptions

- Step 11 stores Phoenix baseline skills as that technology's seeded skill suggestions: Java Spring Boot, Hibernate; React Redux, TypeScript; .NET ASP.NET Core, Entity Framework; Manual Testing Regression, UAT; Python Pandas, FastAPI. The design requires each group to show its skills, and the approved catalog is the Project Forecaster skill list.
- Step 7 returns forecast-window months in `months`, each with `month`, `status`, `submittedVersion`, `hasDraft`, `noChange`, and `netChange` when the contribution supplies it. Project baseline returns stored months outside the window in `earlierMonths`, and only when that month is not Not started. The earlier functional-design review left that JSON shape unnamed.
- Step 3 changes `prisma/schema.prisma`. That file was already in the project. The work cannot store projects and baselines without the new models.

## Implementation steps

- [x] **Step 1 — Project structure**  
  Add the project catalog under `src/lib/forecaster/`. Leave `.env`, `.env.example`, `.gitignore`, `README.md`, and `AGENTS.md` unchanged.  
  *Traces:* NFR9.1, FR2.5

- [x] **Step 2 — Verify the test runner**  
  Confirm the existing Vitest runner and record the unit-scoped command in `unit-test-instructions.md`.  
  *Traces:* NFR7.1

- [x] **Step 3 — Data model**  
  Add Prisma models `Technology` (`id`, `name`), `SkillSuggestion` (`id`, `technologyId`, `skill`), `SkillAdjacency` (`id`, `fromTechnologyId`, `toTechnologyId`, `effortDays`, `difficulty`), `Project` (`id`, `name`, `account`, `active`, `updatedAt`), `BaselineGroup` (`id`, `projectId`, `technologyId`, `skills`, `updatedAt`), and `BaselineRoleCount` (`id`, `baselineGroupId`, `role`, `headcount`). Add indexes on `Project.active`, `BaselineGroup.projectId`, `BaselineRoleCount.baselineGroupId`, and `SkillSuggestion.technologyId`. Keep `ProjectOwnership.projectId` as the access key for one project. Apply the change with a Prisma migration, not `db:push`.  
  *Traces:* BR2.1, BR2.4, BR2.6, NFR1.1, NFR1.2, entities.md

- [x] **Step 4 — Data model tests**  
  Test that the migration creates those tables, the unique technology name, one baseline group per project and technology, and the five role counts.  
  *Traces:* BR2.4, BR2.6, BR2.8

- [x] **Step 5 — Project catalog and technology catalog**  
  Implement project reads, baseline reads, owner naming, technology and adjacency reads, and the activity provider that returns active, inactive, or unknown. Register `registerProjectActivityProvider`, the owned-project names, and the seed contributor from `register-contributions.ts`. Do not write ownership or audit entries from this catalog. When the month-status contribution is absent, each forecast-window month is Not started.  
  *Traces:* BR2.1, BR2.3, BR2.5, BR2.11, BR2.12, BR2.13, C6, C7, C10, C11, NFR2.4, NFR5.3

- [x] **Step 6 — Catalog tests**  
  Test visible projects, owner naming, role totals, absent month status, activity results, and a failed database read.  
  *Traces:* US2.1, US2.2, BR2.2, BR2.5, BR2.11

- [x] **Step 7 — API routes**  
  Add `GET /api/forecaster/projects`, `GET /api/forecaster/projects/{projectId}`, and `GET /api/forecaster/technologies`. Each route calls the access module. A named project route and a technologies request that names a project ask the activity provider first and return 404 with no payload for an inactive or unknown project, for every persona including System Admin, before `authorizeProject`. Another Project Manager's active project returns 403. A database failure returns 503. There is no create-project route and no baseline-edit route.  
  *Traces:* C2, BR2.3, BR2.12, NFR2.1–NFR2.6, NFR5.2

- [x] **Step 8 — API tests**  
  Test the successful list and baseline, 401, 403, 404 including System Admin, catalog-only technologies, and 503.  
  *Traces:* US2.1, US11.1, AC2.1.3, NFR2.4, NFR2.5

- [x] **Step 9 — Screens**  
  Replace the Projects and Project baseline placeholders. Show loading, empty, and error with Retry as distinct states. Show month chips with text beside any status color. Show Earlier months only when a returned month outside the window is not Not started. Do not add a create-project action. Add `data-testid` attributes to interactive controls.  
  *Traces:* US2.1, US11.1, BR2.2, BR2.4, BR2.5, BR2.9, BR2.10, NFR3.1, NFR4.1

- [x] **Step 10 — Screen tests**  
  Test the Project Manager list, the Management read-only list, the empty list, a failed load, the baseline roles, and an earlier month.  
  *Traces:* US2.1, US2.2, US11.1

- [x] **Step 11 — Project seed**  
  Register the project seed contribution. It creates the twelve technologies, the Project Forecaster skill suggestions, and the six directed adjacency pairs, then Phoenix for account Enterprise Platform and the settled baseline counts, then asks access to create Phoenix ownership for `pallav.jain@forecaster.example`. An existing record is left unchanged. The seed writes no audit entry and does not write the first-month submission.  
  *Traces:* BR2.6, BR2.7, BR2.8, BR2.13, NFR5.1, NFR5.7

- [x] **Step 12 — Seed tests**  
  Test that a second seed leaves existing project records unchanged and that a failed seed write rolls back the records that write created.  
  *Traces:* BR2.8, NFR5.1

- [x] **Step 13 — Documentation and traceability**  
  Write `code-summary.md` and `traceability.json` for this unit's stories, rules, and NFRs.  
  *Traces:* US2.1, US2.2, US11.1, NFR1.1, NFR2.4, NFR5.2

## Story traceability

| Story | Steps |
|---|---|
| US2.1 | 5, 6, 7, 8, 9, 10 |
| US2.2 | 3, 5, 7, 9, 11 |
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
