# Performance Requirements — u5-matcher-advisor

**Upstream:** `functional-spec.md`, `rules.md`, `requirements.md`, `contract-summary.md`, `technology-stack.md`.

| ID | Requirement |
|---|---|
| NFR1.1 | The matcher result returns in under 2 seconds for 95 percent of requests when about 50 projects each have 3 months and about 10 forecast rows per month. The org report keeps its own 2-second target, which includes this matcher when it is registered. [Q1] |
| NFR1.2 | Matching stays inside that budget. If the registered matcher does not finish within 2 seconds, the org report returns 503 and no data, as the tracker and report unit already requires. |
| NFR6.1 | When Gemini fails or times out, the advisor reports that the draft is unavailable within 30 seconds. |

## Assumptions & Open Questions

None.
