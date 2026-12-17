# Reliability Requirements — u6-summaries

**Upstream:** `reliability` FD BR6.3, BR6.5, `requirements.md` (NFR1, NFR5), C4.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.5 | DB/C8 errors on summary GET shall return problem details, not crash the process. | Caught errors → 5xx problem JSON; process up. | Fault injection / mock. | NFR1 |
| NFR1.6 | Empty/zero activity is success. | 200 with zero counts (BR6.3); never 404 for empty window. | API test. | BR6.3, AC4.1.1 |
| NFR1.7 | Bedrock failure shall not fail the HTTP request. | 200 + counts + `bedrockError: true` (BR6.5 / AC4.1.3). | Unit test with failing Bedrock. | AC4.1.3 |
| NFR1.8 | Unauthorized subject shall not throw uncaught. | 403 problem; no process abort. | API test. | BR6.2 |
| NFR5.4 | Pilot availability posture. | No multi-AZ summary SLA; single Compose + app (NFR5). | Affirmed practices. | NFR5 |

## Fault tolerance summary

| Fault | Expected behaviour |
|-------|-------------------|
| DB/C8 down | 5xx problem; process up |
| Unauthorized subjectUserId | 403; no payload |
| Zero activity | 200 zeros |
| Bedrock down/timeout | 200 counts + bedrockError |
