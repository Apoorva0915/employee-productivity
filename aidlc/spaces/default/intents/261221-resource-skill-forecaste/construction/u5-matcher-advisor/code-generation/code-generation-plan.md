# Code Generation Plan — u5-matcher-advisor

**Unit:** U5 `u5-matcher-advisor` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit, API, and screen tests; existing suite stays green)  
**Stories:** US6.1, US7.1, US11.1  
**Contracts:** C5, C6, C7, C8, C9, C10, C12  
**Upstream:** `unit-of-work.md`, `requirements.md`, `functional-spec.md`, `rules.md`, `entities.md`, `contract-summary.md`, `security-design.md`, `performance-design.md`, `infrastructure-specification.md`.

## Summary

- Builds: The skill matcher, the Reskill vs hire advisor, and the insert-only AI log
- Touches: `prisma/schema.prisma`, `prisma/migrations/`, `src/lib/forecaster/`, `src/app/api/forecaster/matcher/`, `src/app/api/forecaster/advisor/`, `src/app/advisor/`, `src/components/forecaster/`, and `src/lib/forecaster/register-contributions.ts`
- Tests: About 55 Vitest unit, API, latency, and screen tests for matching, advisor runs, decisions, the AI log, and the advisor screen

## Scope

Deliver the skill matcher and the advisor inside the existing Employee Productivity Assistant:

- Deterministic matching of latest submitted forecasts of active projects
- Matcher HTTP route and C9 `matchSubmittedForecasts` for the org report
- Advisor draft through the existing Gemini integration, with a 30-second timeout
- Accept, Accept with edits, and Reject, with forecast rows left unchanged
- Insert-only AI log filled for the existing Audit & AI log screen
- Advisor screen with loading, empty, error, Retry, drafting, and review

**Out of scope:** Creating or editing a forecast, building the tracker, the org report, or the CSV, and changing a submitted version.

## Implementation steps

- [x] **Step 1 — Project structure**  
  Add matcher and advisor modules under `src/lib/forecaster/` and keep the matcher and advisor routes and the advisor page in `src/app/`. Leave `.env`, `.env.example`, `.gitattributes`, `.gitignore`, `AGENTS.md`, and `README.md` unchanged. Change `prisma/schema.prisma` only because this unit cannot store advisor runs, decisions, or the AI log without it.  
  *Traces:* BR7.5, NFR9.1

- [x] **Step 2 — Verify the test runner**  
  Confirm the existing Vitest runner and record the unit-scoped command in `unit-test-instructions.md`.  
  *Traces:* NFR7.1

- [x] **Step 3 — Data model**  
  Add Prisma models and one migration named for this unit:  
  - `AdvisorRun` with `id`, `userId`, `at`, `model`, `prompt`, `toolCalls`, `output`, `label`, `status`, `draft`, and `edited`, mapped to `advisor_runs`. An index on `userId` and `at` supports the 5-runs-in-10-minutes count.  
  - `AdvisorDecision` with `id`, `advisorRunId`, `userId`, `at`, `decision`, and `editedDraft`, mapped to `advisor_decisions`. A unique constraint on `advisorRunId` allows one decision per run.  
  - `AiLogEntry` with `id`, `at`, `userId`, `model`, `prompt`, `toolCalls`, `output`, `editedDraft`, `decision`, and `advisorRunId`, mapped to `ai_log_entries`. Entries are insert-only.  
  Add the matching `User` relations. `npm run db:migrate` applies the migration. `npm run db:push` is not used. Skill adjacency stays in the table projects and baseline already owns. The matcher stores nothing.  
  *Traces:* BR7.2, BR7.5, BR7.6, BR7.7, NFR9.1

- [x] **Step 4 — Data model tests**  
  Test that the migration SQL creates the three tables, the user-and-time index, and the unique decision constraint, and that a second decision for the same run cannot be stored.  
  *Traces:* BR7.6, BR7.7, NFR9.1

- [x] **Step 5 — Data access**  
  Add Prisma reads and writes for advisor runs, decisions, and AI log entries. Count a user's runs in the previous 10 minutes and insert a new run in one transaction. Record a decision only when the run is pending review and holds a valid draft, and lock that run so two concurrent decisions leave one recorded decision. List AI log entries for the provider. An advisor run, edit, or decision and its AI log entry succeed or fail together.  
  *Traces:* BR7.5, BR7.6, BR7.7, NFR5.1, NFR2.11

- [x] **Step 6 — Data access tests**  
  Test a stored run, a rate-limit count inside the transaction, a refused second decision, a concurrent decision that leaves one record, and an AI log list that returns insert-only entries.  
  *Traces:* BR7.6, BR7.7, BR7.5

- [x] **Step 7 — Business logic**  
  Implement `matchSubmittedForecasts` as C9. Obtain active project ids from `listActiveProjects`, read `listLatestSubmitted` for the three window months, and keep only forecasts whose project id is in that active set. Flatten each unit of absolute change into one person. Walk demand in forecast-window month earliest first, project id ascending, role order TL, DEV, QA, BA, SM, technology id ascending, and row id ascending. Pair every demanded person on a row before the next row. Prefer Redeploy, then Reskill with directed adjacency effort and difficulty from `listAdjacency`, then Unclassified, otherwise Hire. When several unused releases qualify for the same preference, take the first unused release in that same order. Use each released person once. Group identical pairings and leftover releases. Extend `MatcherPair` with optional `source`, `effortDays`, and `difficulty`. Register C9 with `registerMatcher` and register the AI log provider from `registerContributions()` after the navigation count.  
  Implement the advisor: build the prompt from aggregated counts, roles, technologies, and skills only; scan the assembled prompt with the allow-list and `containsPersonalData`; call existing `invokeGemini` through an injectable draft function with a 30-second timeout; accept only a summary, recommendations, and training outline; scan draft, Accept, and AI log text with the same personal-data rule; refuse a sixth run with 429; refuse a later or invalid-state decision with 409. Accepting a draft does not change forecast rows. The Gemini credential is not written to the AI log, an API response, or a log.  
  *Traces:* BR6.1–BR6.5, BR7.1–BR7.7, C7, C8, C9, C10, C12, NFR2.4, NFR2.6, NFR2.7, NFR2.9, NFR2.10, NFR5.1, NFR6.1

- [x] **Step 8 — Business logic tests**  
  Test Redeploy before Reskill, adjacency effort and difficulty, Unclassified, Hire, the first-unused-release tie-break, person expansion, grouped quantity, leftover releases, inactive projects omitted, drafts excluded, deterministic output, prompt allow-list, personal-data refusal, invalid Gemini output, rate limit, and a later decision refused.  
  *Traces:* US6.1, US7.1, BR6.1, BR6.2, BR6.5, BR7.2, BR7.3, BR7.4, BR7.6, BR7.7

- [x] **Step 9 — API routes**  
  Add `GET /api/forecaster/matcher`, `POST /api/forecaster/advisor/runs`, and `POST /api/forecaster/advisor/runs/{runId}/decision`. Each route checks the existing session, then calls `authorizePage(userId, "advisor")` through `requireForecasterAccess("advisor")`. These routes do not call `authorizeProject`. An unauthenticated request returns 401. A Project Manager or a user with no forecaster persona returns 403. Start one timer at matcher route entry. A database failure or an access-store failure returns 503 as `application/problem+json` with no matcher or advisor data. A sixth advisor run returns 429. Gemini failure, timeout, or invalid output returns 503, records the run as unavailable, and leaves the matcher usable. Personal data in an edited draft returns 400. A later decision, or a decision on a run that is still drafting, unavailable, missing, or without a valid draft, returns 409. Add 429 to `forecasterError` if a typed rate-limit error is used. Log elapsed milliseconds on the matcher route, and log a request that exceeds 2 seconds as over budget.  
  *Traces:* C5, BR6.4, BR7.1, BR7.6, BR7.7, NFR1.1, NFR1.4, NFR2.1–NFR2.3, NFR5.2, NFR6.2, NFR6.3

- [x] **Step 10 — API tests**  
  Test a successful matcher for Management and System Admin; 401; 403 for a Project Manager; 503 for a database failure and an access-store failure; a successful advisor draft with a mocked Gemini call; 429 on the sixth run; 400 on personal data in an edited draft; 409 on a later decision; and 503 when Gemini fails. Add `src/app/api/forecaster/matcher-latency.test.ts`: about 50 projects, 3 months, and about 10 rows per month, 20 HTTP 200 matcher requests. p95 is the 19th sorted elapsed value. The check fails if that p95 is 2000 milliseconds or more. 503 responses are excluded.  
  *Traces:* US6.1, US7.1, AC6.1.5, AC7.1.3, AC7.1.4, NFR1.1, NFR1.4, NFR2.2

- [x] **Step 11 — Advisor screen**  
  Replace the advisor placeholder with `AdvisorScreen`. Show the matcher result for all three window months, leftover releases, the all-allocated message, and the empty message "There is no submitted data." Loading copy is "Loading matcher…". A failed matcher load says what failed and offers Retry, and is not shown as empty. Draft recommendation shows "Preparing advisor draft…" and leaves the matcher usable. A successful draft is labelled "AI-generated · review before use". The page title is "Reskill vs hire advisor". Edit draft, Accept, Accept with edits, and Reject are separate actions. After an edit, Accept is unavailable. Reject asks for confirmation. An unavailable draft says "The advisor draft is unavailable." and offers Try again. A rate-limit refusal says "You can start 5 advisor runs in 10 minutes. Try again later." Skills and draft text are shown as text. Add `data-testid` attributes to interactive controls. Keep the existing Audit & AI log screen; this unit fills the AI log provider it already reads.  
  *Traces:* US6.1, US7.1, US11.1, BR6.3, BR7.1, BR7.2, BR7.3, BR11.1, NFR3.1, NFR4.1

- [x] **Step 12 — Screen tests**  
  Test matcher figures and leftover releases, empty and error states, draft review actions, unavailable draft with the matcher still shown, rate-limit copy, personal-data refusal, and skills shown unchanged.  
  *Traces:* US6.1, US7.1, US11.1, AC11.1.1, BR11.1

- [x] **Step 13 — Environment and build configuration**  
  Keep the existing local Next.js server, Docker Compose PostgreSQL, and Gemini environment variables. Register this unit from `register-contributions.ts` so the matcher slot and the AI log provider are available at startup. Add no new secret name. Do not write a password into `.env`. Do not run the demo seed.  
  *Traces:* NFR7.1, NFR8.1, NFR9.1, C10, C12

- [x] **Step 14 — Documentation and traceability**  
  Write `code-summary.md`, `traceability.json`, and `source-manifest.json` for this unit's stories, rules, and NFRs.  
  *Traces:* US6.1, US7.1, US11.1, NFR1.1, NFR2.2, NFR5.2

## Story traceability

| Story | Steps |
|---|---|
| US6.1 | 7, 8, 9, 10, 11, 12 |
| US7.1 | 3, 5, 7, 8, 9, 10, 11, 12 |
| US11.1 | 11, 12 |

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
