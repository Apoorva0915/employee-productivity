# Reliability Requirements — u7-ops

**Upstream:** `functional-spec.md` (WF1–WF2), `rules.md` (BR7.1–BR7.2), `requirements.md` (NFR1, NFR5), C5.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.5 | When the app process is up and DB is healthy, health reports overall ok. | `status: ok`, `database: true`, HTTP **200**. | Integration / API test with mocked or live DB success. | AC7.1.1, C5 |
| NFR1.6 | When DB is unreachable, health degrades gracefully without crashing the process. | `status: degraded`, `database: false`, HTTP **200**; handler catches probe errors. | Stop Postgres / mock failure; assert body + process still serves. | AC7.1.1, BR7.2 |
| NFR1.7 | Distinguish process-down from DB-down for operators. | Process-down → TCP/connection failure at LB; DB-down → HTTP 200 + degraded JSON (C5). | Ops runbook / demo script. | NFR1, C5 |
| NFR1.8 | Logging helper failures must not take down the request path if logging itself throws (best effort). | Prefer try/catch around log write or guaranteed non-throwing helper; never swallow the original business error. | Unit test / code review. | NFR1, Construction Error Handling |
| NFR5.3 | Pilot availability posture. | No formal multi-AZ SLA this release (NFR5 manual/local); health + logs are the operability bar for a single environment. | Affirmed practices. | NFR5 |

## Fault tolerance summary

| Fault | Expected behaviour |
|-------|-------------------|
| DB down | degraded JSON; app continues |
| App process down | LB/TCP fail (outside in-app health) |
| Log sink pressure | stdout backpressure only; no remote sink required |
