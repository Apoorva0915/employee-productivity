# Logical Components — u4-tracker-report

**Upstream:** `tech-stack-decisions.md`, `functional-spec.md`, `contract-summary.md`.

## Components

| Component | Responsibility | Failure domain |
|---|---|---|
| Tracker route | Authorize and return the submission tracker | A route failure returns 401, 403, or 503 and no tracker data |
| Report route | Authorize, build the org report, and export the CSV | A route failure returns 400, 401, 403, or 503 and no report or CSV data |
| Reporting service | Active-project filter, month summaries, latest submitted totals, view and filters | A failed read returns no partial report |
| Matcher slot | Hold the registered C9 function `matchSubmittedForecasts`, or leave the slot empty. The skill matcher unit registers that function at application start | An empty slot still loads the report. After registration, a matcher failure or an unfinished match at the shared deadline returns 503 |
| Navigation count | Register the tracker count through C10 | A failed count stays unset |

## Isolation strategy

Tracker and report data stay in the existing application and database. Existing productivity features remain. A separate reporting store was set aside because the tracker and the report must reuse the existing users, session, and database. [NFR7.1]

Reporting does not write forecasts and does not write the audit log. It reads active projects through the projects module, month status and latest submitted forecasts through C8, and the matcher through the slot this unit owns. At application start it registers the navigation count provider. The skill matcher unit later registers the C9 matcher into that slot. Access does not import this unit. Access unavailable before a reporting read returns 503 and no data.

## Assumptions & Open Questions

None.
