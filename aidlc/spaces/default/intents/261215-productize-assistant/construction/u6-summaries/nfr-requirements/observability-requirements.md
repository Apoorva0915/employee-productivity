# Observability Requirements — u6-summaries

**Upstream:** `observability` needs from NFR1/NFR4/NFR5, U7 logger, AC7.1.2.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.9 | Summary boundary failures (401/403/5xx) shall emit structured logs when useful. | JSON level/message/ts; no title dumps at info (NFR4.7). | Spot-check deny paths. | NFR1 |
| NFR1.10 | Bedrock failures shall be visible without spamming titles. | warn/error with `bedrockError` / reason code. | Code review / logger mock. | NFR1, AC4.1.3 |
| NFR1.11 | No dedicated summary metrics backend this release. | Logs + Vitest only (NFR5). | NFR5. | NFR1, NFR5 |
| NFR5.3 | Alerting. | No automated pager for summary/Bedrock failures this release. | NFR5. | NFR5 |

## SLI / SLO (pilot)

| SLI | SLO (pilot) |
|-----|-------------|
| authorize deny → 403 empty | 100% under test |
| Bedrock fail → 200 + bedrockError + counts | 100% under test |
| Zero window → zeros not 5xx | 100% under test |

## Out of scope

- Health endpoint — **u7-ops**
- Distributed tracing — deferred
