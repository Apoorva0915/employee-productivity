# Logical Components — u3-monthly-forecast

**Upstream:** `tech-stack-decisions.md`, `functional-spec.md`, `contract-summary.md`.

## Components

| Component | Responsibility | Failure domain |
|---|---|---|
| Forecast routes | Authorize and expose the forecast month | A route failure returns 401, 403, 404, 409, or 503 and no partial forecast |
| Forecast service | Draft rows, notes, submit, revise, role totals, and negative-headcount checks | A failed write rolls back the change and the audit entry |
| Month-status provider | Status, submitted version, draft, no change, and net change | Registration is mandatory at application start. A failed status read is an error for the caller and is not reported as Not started |
| Seed contributor | First-month demo submission | Reseeding leaves an existing submission unchanged |
| Audit append | Insert-only forecast audit entry | The entry and the forecast change succeed or fail together |

## Isolation strategy

Forecast data stays in the existing application and database. Existing productivity features remain. A separate forecast store was set aside because forecasts reuse the existing users, session, and database. [NFR7.1]

Forecast does not import later units. It registers the month-status provider and the seed contributor at application start. Later units read submitted forecasts through the in-process forecast reads.

## Assumptions & Open Questions

None.
