# Performance Design — u5-matcher-advisor

**Upstream:** `performance-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Budgets

The matcher result returns in under 2 seconds for 95 percent of requests when about 50 projects each have 3 months and about 10 forecast rows per month. The org report keeps its own 2-second target, which includes this matcher when it is registered. [NFR1.1]

Matching stays inside that budget. If the registered matcher does not finish within 2 seconds, the org report returns 503 and no data. [NFR1.2]

When Gemini fails or times out, the advisor reports that the draft is unavailable within 30 seconds. The matcher on the same page stays usable. [NFR6.1]

A successful matcher response is HTTP 200 with the matcher body. The two-second p95 counts those successful responses only. A 503, a 401, or a 403 does not count as meeting the budget.

## Matcher deadline

Each matcher request has one timer that starts when the route begins and covers the whole request: the session check, `authorizePage`, the active-project and submitted-forecast reads, matching, and writing the response. The two-second budget is that end-to-end time.

C9 `matchSubmittedForecasts` receives the latest submitted forecasts of active projects and matches in process. It does not call Gemini. The org report caller enforces its own remaining time when it invokes the registered matcher.

## Reads

Matcher results and advisor runs are not cached. Each matcher request reads current active projects and the latest submitted forecasts from PostgreSQL, then matches in process. [Q2]

The matcher loads active project ids once, then loads `listLatestSubmitted` for the three window months, then keeps only forecasts whose project id is in that active set. It does not loop one query per project. At about 50 projects and three window months, that is at most about 150 project-months.

## Advisor call

An advisor run builds the prompt from the current matcher result, then calls Gemini with a 30-second timeout. The matcher GET does not wait on Gemini.

## Assumptions & Open Questions

None.
