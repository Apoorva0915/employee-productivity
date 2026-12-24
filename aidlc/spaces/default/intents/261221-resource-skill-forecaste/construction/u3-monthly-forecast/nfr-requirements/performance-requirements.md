# Performance Requirements — u3-monthly-forecast

**Upstream:** `functional-spec.md`, `rules.md`, `requirements.md`, `contract-summary.md`, `technology-stack.md`.

| ID | Requirement |
|---|---|
| NFR1.1 | Opening a forecast month returns in under 1 second for 95 percent of requests on the local application, with about 50 projects and about 10 rows per month. [Q1] |
| NFR1.2 | Adding, editing, removing, saving a note, submitting, or revising returns in under 1 second for 95 percent of requests at that volume. The negative-headcount check stays inside that budget. [Q1] |
| NFR1.3 | The month-status read for about 50 projects and the three forecast-window months returns in under 1 second for 95 percent of requests, so Projects and Project baseline can stay within their own one-second target. |

## Assumptions & Open Questions

None.
