# Performance Design — u4-tracker-report

**Upstream:** `performance-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Budgets

The org report returns in under 2 seconds for 95 percent of requests when about 50 projects each have 3 months and about 10 forecast rows per month. The measurement includes the matcher when the matcher is registered. [NFR1.1]
The submission tracker and the CSV export use that same volume and return in under 2 seconds for 95 percent of requests. [NFR1.2]
Matching the full latest-submitted set before filters are applied stays inside the org-report and CSV budgets. If the registered matcher does not finish within 2 seconds, the report or CSV returns 503 and no data. [NFR1.3]

A successful response is HTTP 200 with the tracker body, the org-report body, or the CSV body. The two-second p95 counts those successful responses only. A 503, a 401, a 403, or a 400 does not count as meeting the budget. The local p95 check runs at the reference volume with the matcher registered.

## End-to-end deadline

Each tracker, report, and CSV request has one timer that starts when the route begins and covers the whole request: the session check, `authorizePage`, any navigation-count work that access performs while building the access context, the data reads, matching when the matcher is registered, filtering, and writing the response. The two-second budget is that end-to-end time. There is no second timer that starts after the reads.

When the matcher is registered, it receives only the time remaining on that shared deadline. If the deadline is reached before a successful body is ready, the route returns 503 and no data. Over-budget logging and the local p95 check use the same elapsed time from route entry.

## Authorization cost

`authorizePage` loads the access context. For Management and System Admin, that load also asks the registered navigation-count provider. A failed count stays unset and does not fail the data read. That authorization and count work is inside the same two-second budget. The count provider uses the same batched active-project and month-status reads as the tracker, so one request does not scan each project separately.

## Reads

Tracker, report, and CSV results are not cached. Each request reads current active projects, month status, and the latest submitted forecasts from PostgreSQL. [Q2]

The tracker loads the active projects once, then asks `listMonthStatuses` for those project identifiers and the three window months in one batched read. It does not loop one query per project. Inactive projects are omitted. At about 50 projects and three window months, that is at most about 150 project-months.

The org report loads the latest submitted versions of the three window months with `listLatestSubmitted`, then keeps only rows whose project is active. Drafts and revision drafts are excluded. When the matcher slot is filled, the report runs the registered C9 matcher on that full submitted set before any view or filter is applied. Filters then run in process. The CSV is built from the same report payload, so a CSV request pays the same read and matcher cost as the on-screen report.

## Matcher wall clock

When the matcher slot is filled, matching is part of the shared end-to-end deadline. If matching has not finished when that deadline is reached, the route returns 503 and no report or CSV data. An empty matcher slot does not call the matcher: every filtered addition is Unclassified, and the report still loads.

## Assumptions & Open Questions

None.
