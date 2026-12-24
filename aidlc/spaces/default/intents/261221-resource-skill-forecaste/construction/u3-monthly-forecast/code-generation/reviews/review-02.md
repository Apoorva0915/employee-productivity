## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-24T02:46:09Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | src/lib/forecaster/forecast.ts > submitForecastMonth | When there is no draft and no final version, submit throws AccessConflictError ("There is no draft to submit") instead of creating a final empty submission. Requirements and BR3.8 require a month with no rows to be submittable as submitted with no change from a not-started month (revision 0). The forecast month UI exposes Submit on an empty editable month, so editors get 409 Conflict rather than a submitted month. | On submit from a not-started month, create the draft if needed (or submit in one transaction without a prior row write), lock, mark FINAL with zero rows, record submitter/time, and return the submitted month; add a unit test for zero-row submit from not started. | Resolved (reviewer) |
| R-02 | Major | src/lib/forecaster/forecast.ts > seedPhoenixForecastMonth | Reseed idempotency only checks for a FINAL on the current `forecastWindow()[0]` month. BR3.15 requires that a second seed must not duplicate the demo submission and must not move it onto a new first window month when the calendar advances. If Phoenix already has a demo final on an earlier window month, a later seed can submit again on the new first month. | Treat any existing Phoenix demo final (e.g. any FINAL for the project created by the seed path, or any FINAL outside the current first month) as "unchanged"; add a test that stubs a shifted window and an existing final on the prior first month. | Resolved (reviewer) |
| R-03 | Major | src/components/forecaster/ForecastMonthScreen.tsx > emptyRowForm | The add-row form initializes `probability` to `"80"`, contradicting BR3.2 / AC3.1.4 ("A new row has no default probability"). Editors can add a row without consciously setting probability. | Clear the probability field in the empty form (and validate required entry before add) so new rows do not ship a server-side probability until the editor provides one. | Resolved (reviewer) |
| R-04 | Critical | src/components/forecaster/ForecastMonthScreen.tsx > People table Actions | AC3.2.1 and BR3.4 require an editor to save edits to an existing draft row. The screen lists rows with only a Remove control and never calls `PUT .../rows/{rowId}` (`updateForecastRow` exists in `src/lib/forecaster/forecast.ts` and the API route, but no UI path uses it). Project Managers cannot correct a row without delete-and-re-add, which also skips the ROW_EDIT audit path. | Add an in-place or dialog edit flow that PUTs the row with `revision`, validates like add, refreshes the month view, and cover it in `forecast.component.test.tsx`; align `traceability.json` AC3.2.1 with the screen and service tests. | New |

> R-01 Reviewer note: `submitForecastMonth` calls `getOrCreateDraft` when there is no draft and `revision === 0`, then locks FINAL with zero rows; `forecast.test.ts` covers not-started submit.

> R-02 Reviewer note: `seedPhoenixForecastMonth` returns `unchanged` when any FINAL exists for the project; `forecast.test.ts` covers a shifted window with an existing final on the prior first month.

> R-03 Reviewer note: `emptyRowForm.probability` is `""`; `addRow` blocks add until probability is entered.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| npx vitest run (unit-scoped command) | PASS: 6 files, 34 tests | Forecaster unit tests green; they do not exercise row edit in the UI or `updateForecastRow` in `forecast.test.ts`. |
| npm test | PASS: 55 files, 271 tests | Full suite green; does not compensate for the missing edit workflow. |
