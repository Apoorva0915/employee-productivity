# Performance Requirements — u4-tracker-report

**Upstream:** `functional-spec.md`, `rules.md`, `requirements.md`, `contract-summary.md`, `technology-stack.md`.

| ID | Requirement |
|---|---|
| NFR1.1 | The org report returns in under 2 seconds for 95 percent of requests when about 50 projects each have 3 months and about 10 forecast rows per month. The measurement includes the matcher when the matcher is registered. |
| NFR1.2 | The submission tracker and the CSV export use that same volume and return in under 2 seconds for 95 percent of requests. [Q1] |
| NFR1.3 | Matching the full latest-submitted set before filters are applied stays inside the org-report and CSV budgets. If the registered matcher does not finish within 2 seconds, the report or CSV returns 503 and no data. |

## Assumptions & Open Questions

None.
