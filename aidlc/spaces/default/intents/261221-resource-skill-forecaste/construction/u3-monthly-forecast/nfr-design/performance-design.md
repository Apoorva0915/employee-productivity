# Performance Design — u3-monthly-forecast

**Upstream:** `performance-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Budgets

Opening a forecast month stays under 1 second for 95 percent of local requests at about 50 projects and about 10 rows per month. [NFR1.1]
Adding, editing, removing, saving a note, submitting, or revising stays under 1 second at that volume. The negative-headcount check reads the baseline, earlier submitted months, and the draft's rows in the same request and stays inside that budget. [NFR1.2]
The month-status read for about 50 projects and the three window months stays under 1 second, so Projects and Project baseline can keep their own one-second target. [NFR1.3]

## Reads

Forecast months are not cached. Each request reads the current draft or submitted version from PostgreSQL. [Q2]
A month read loads one project-month, its rows, the project baseline, and earlier submitted months needed for role totals. It does not scan every project.

## Month-status read

`listMonthStatuses` loads the requested project identifiers and months in one batched read of forecast versions and their rows. At about 50 projects and three window months, that is at most about 150 project-months and about 1,500 rows, including revision drafts. The read does not loop one query per project. Forecast versions are indexed by project and month so the batch can find each requested month and, for Project baseline, stored months outside the window. Net change is summed from the rows of the version that drives the status.

## Headcount checks

A write that can change headcount reads the baseline, earlier submitted months in the window, later submitted months, and the current draft inside the same database transaction as the write. The transaction uses the database default isolation. Concurrent editors of the same draft are ordered by the revision token: the later save is refused if the draft changed. The headcount check uses the rows committed in that transaction. [NFR1.2]

## Assumptions & Open Questions

None.
