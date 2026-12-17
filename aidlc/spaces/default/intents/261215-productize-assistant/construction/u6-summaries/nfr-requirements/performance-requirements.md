# Performance Requirements — u6-summaries

**Upstream:** `functional-spec.md` (WF1–WF3), `rules.md` (BR6.1–BR6.7), `requirements.md` (NFR1, NFR5), C4, C7, C8.  
**Unit kind:** service — Summary HTTP (C4) + Bedrock narrative + S4 UI.  
**Note:** U6 **NFR1.x** = summary-surface operability, not U7 `/health`.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.1 | Daily summary GET (self, counts path) shall feel interactive excluding Bedrock wait. | p95 **≤ 700 ms** for authorize + C8 aggregate + count mapping with Bedrock mocked/skipped. | Timed Vitest with mocked Bedrock. | NFR1, US4.1, C4 |
| NFR1.2 | Cross-user summary GET shall stay within interactive band after authorize (counts path). | p95 **≤ 800 ms** when authorize allows (C7 + C8), Bedrock mocked. | API timing with ManagerReportee. | NFR1, US5.1, C7 |
| NFR1.3 | Full response including Bedrock narrative shall bound wall time on pilot host. | p95 **≤ 8 s** when Bedrock reachable; on timeout/fail return counts within NFR1.1/1.2 budgets with `bedrockError` (BR6.5). | Timed test with mock delay / failing client. | NFR1, AC4.1.2–AC4.1.3 |
| NFR1.4 | Aggregation shall use C8 only — no second overdue rule or full-table Task scan in U6. | C8 `listTasksForUser` / overdue helpers; same start-of-today UTC overdue. | Code review / unit test. | NFR1, BR6.4, C8 |

## Out of scope

- Auth/login p95 — **u2-foundation**
- C8 helper internal budgets — **u3-tasks**
- Digest send — **u4/u5**
- Health probe — **u7-ops**
