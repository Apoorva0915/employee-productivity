# Code Generation Plan — u4-tracker-report

**Unit:** U4 `u4-tracker-report` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit, API, and screen tests; existing suite stays green)  
**Stories:** US4.1, US5.1, US5.2, US11.1  
**Contracts:** C4, C6, C7, C8, C9, C10  
**Upstream:** `unit-of-work.md`, `requirements.md`, `functional-spec.md`, `rules.md`, `entities.md`, `contract-summary.md`, `security-design.md`, `performance-design.md`, `infrastructure-specification.md`.

## Summary

- Builds: The submission tracker, the org report, and the CSV export
- Touches: `src/lib/forecaster/`, `src/app/api/forecaster/tracker/`, `src/app/api/forecaster/report/`, `src/app/tracker/`, `src/app/report/`, `src/components/forecaster/`, and `src/lib/forecaster/register-contributions.ts`
- Tests: About 45 Vitest unit, API, and screen tests for the tracker, the org report, the CSV, the matcher slot, and the navigation count

## Scope

Deliver the submission tracker and the org report inside the existing Employee Productivity Assistant:

- Tracker cells for each active project and each forecast-window month
- Month summaries and the shared navigation count for the first window month
- Org report totals from the latest submitted version of each project-month
- Monthly and consolidated views, with role, technology, and project filters
- Hire-versus-reskill signal, including the empty matcher slot
- CSV export of the on-screen report
- Tracker and report screens with loading, empty, error, and Retry

**Out of scope:** Creating or editing a forecast, the skill matcher implementation, the advisor, and any schema change.

## Implementation steps

- [x] **Step 1 — Project structure**  
  Add the reporting service under `src/lib/forecaster/` and keep the tracker and report pages in `src/app/`. Leave `.env`, `.env.example`, `.gitignore`, `README.md`, `AGENTS.md`, and `prisma/schema.prisma` unchanged. This unit adds no table, column, index, or migration.  
  *Traces:* BR5.9, NFR9.1

- [x] **Step 2 — Verify the test runner**  
  Confirm the existing Vitest runner and record the unit-scoped command in `unit-test-instructions.md`.  
  *Traces:* NFR7.1

- [x] **Step 3 — Reporting service**  
  Implement the tracker, the org report, the CSV, the matcher slot, and the navigation count. Add `listActiveProjects` on the projects module so reporting can read each active project's `id` and `name` without opening forecast tables. The tracker loads those active projects once, then asks `listMonthStatuses` for those identifiers and the three window months in one batched read. Each cell shows Submitted with its version, Submitted · no change, Draft only, or Not started. Draft only and Not started count as not submitted. The org report loads `listLatestSubmitted` for the three window months and keeps only active projects. Drafts are excluded. When the matcher slot is empty, every filtered addition is Unclassified and the report still loads. When the slot is filled, the report calls the registered matcher on the full submitted set before view and filters. `registerMatcher` accepts `(submitted) => Promise<MatcherResult>`. Monthly view with no month uses the first window month. The by-role table lists all five roles. The month-by-month table returns the three window months; the screen and the CSV add the 3-month total from those three rows. CSV sections are totals, hire-versus-reskill signal, by role, by technology, month by month, and submitted lines. A text cell that begins with `=`, `+`, `-`, or `@` is escaped. Numeric addition and deletion cells stay numeric. A value with a comma, quote, or newline is quoted. The navigation count is the number of active projects that have not submitted the first window month. A failed count throws so the shared header leaves the count unset. Register the navigation count from `register-contributions.ts`. Do not register a matcher here; the skill matcher unit registers it later.  
  *Traces:* BR4.1–BR4.5, BR5.1–BR5.5, C7, C8, C9, C10, NFR1.3, NFR2.4, NFR5.1, NFR5.7

- [x] **Step 4 — Reporting service tests**  
  Test tracker statuses, a draft that is not counted as submitted, a submitted month with no rows, inactive projects omitted, latest submitted totals, a draft excluded from the report, Monthly default month, combined filters, five role totals, empty-slot Unclassified, matcher-before-filter labels, CSV formula escape and quoting, and a failed navigation count.  
  *Traces:* US4.1, US5.1, US5.2, BR4.2, BR4.3, BR5.1, BR5.2, BR5.4, BR5.5

- [x] **Step 5 — API routes**  
  Add `GET /api/forecaster/tracker`, `GET /api/forecaster/report`, and `GET /api/forecaster/report.csv`. Start one timer at route entry. Tracker calls `authorizePage(userId, "tracker")`. Report and CSV call `authorizePage(userId, "report")`. These reads do not call `authorizeProject`. An unauthenticated request returns 401. A Project Manager or a user with no forecaster persona returns 403. An invalid month, role, or view returns 400. A database failure, an access-store failure, a registered matcher failure, or a request that reaches the shared 2-second deadline returns 503 as `application/problem+json` with no tracker, report, or CSV data. When the matcher is registered, the route waits with `Promise.race` between the matcher promise and the remaining milliseconds of that deadline, and discards a late matcher result. CSV stays available when the report has no submitted data. Log elapsed milliseconds, and log a request that exceeds 2 seconds as over budget.  
  *Traces:* C4, BR4.4, BR5.10, NFR1.1, NFR1.2, NFR1.5, NFR2.1–NFR2.3, NFR2.6, NFR5.2, NFR5.3

- [x] **Step 6 — API tests**  
  Test a successful tracker, report, and CSV for Management and System Admin; 401; 403 for a Project Manager; 400 for an invalid filter; 503 for a database failure, an access-store failure, a registered matcher failure, and a deadline; and CSV on an empty report. Add `src/app/api/forecaster/report-latency.test.ts`: about 50 projects, 3 months, and about 10 rows per month, with a registered matcher, 20 HTTP 200 requests for each of the tracker, the org report, and the CSV. p95 is the 19th sorted elapsed value. The check fails if any of those p95 values is 2000 milliseconds or more. 503 responses are excluded.  
  *Traces:* US4.1, US5.1, US5.2, AC4.1.3, AC5.1.6, AC5.2.3, NFR1.1, NFR1.2, NFR1.5, NFR2.2

- [x] **Step 7 — Tracker and report screens**  
  Replace the tracker and report placeholders. Show loading, empty, and error with Retry as distinct states. Tracker empty copy is "No active projects." Report empty copy is "There is no submitted data for this selection." Status is not conveyed by color alone. View opens that project's forecast. Management sees that forecast read-only. Clear filters restores Monthly view, the first window month, and All. CSV export uses the same period and filters as the screen. Skills and notes are shown as text. Add `data-testid` attributes to interactive controls.  
  *Traces:* US4.1, US5.1, US5.2, US11.1, BR4.1, BR5.2, BR5.6, BR5.7, BR5.8, NFR3, NFR4

- [x] **Step 8 — Screen tests**  
  Test the tracker statuses and month counts, the tracker empty and error states, the report figures and filters, the report empty and error states, CSV export, Clear filters, and skills shown unchanged.  
  *Traces:* US4.1, US5.1, US5.2, US11.1, AC4.1.1, AC5.1.5

- [x] **Step 9 — Environment and build configuration**  
  Keep the existing local Next.js server and Docker Compose PostgreSQL. Register this unit from `register-contributions.ts` so the navigation count is available at startup. Add no new secret and no schema command.  
  *Traces:* NFR7.1, NFR9.1, C10

- [x] **Step 10 — Documentation and traceability**  
  Write `code-summary.md`, `traceability.json`, and `source-manifest.json` for this unit's stories, rules, and NFRs.  
  *Traces:* US4.1, US5.1, US5.2, US11.1, NFR1.1, NFR2.2, NFR5.2

## Story traceability

| Story | Steps |
|---|---|
| US4.1 | 3, 4, 5, 6, 7, 8 |
| US5.1 | 3, 4, 5, 6, 7, 8 |
| US5.2 | 3, 4, 5, 6, 7, 8 |
| US11.1 | 6, 7, 8 |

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
