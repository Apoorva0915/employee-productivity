# Monitoring Design — u6-summaries

**Upstream:** `observability-design.md`, `reliability-design.md`, `performance-design.md`, NFR1.x, NFR5.3–NFR5.4.  
**Stance:** Pilot summary operability = **structured stdout logs + Vitest + manual smoke**. No CloudWatch/Prometheus this release.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|----------------|
| Self counts-path p95 | Manual timing / tests | ≤ 700 ms (Bedrock mocked) | NFR1.1 |
| Cross-user counts-path p95 | Manual timing / tests | ≤ 800 ms (Bedrock mocked) | NFR1.2 |
| Bedrock-inclusive / degrade | Timed mock fail | ≤ 8 s live or 200 + bedrockError | NFR1.3 / AC4.1.3 |
| Peer unauthorized | API tests | 403; no payload | NFR4.2 / NFR4.3 |
| Zero window | API tests | 200 zeros | NFR1.6 / BR6.3 |
| Bedrock fail preserves counts | Unit tests | counts unchanged; bedrockError true | AC4.1.3 |
| subjectUserId (no open userId) | API tests | productized query param | NFR4.4 |

## Alerts

| Alert | Condition | Severity | Routes to |
|-------|-----------|----------|-----------|
| (none automated this release) | — | — | Operators watch logs manually (NFR5.3) |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|-----|------------|-------------------|
| authorize deny → 403 empty | 100% under test | Per SummaryAuthorizeGate change |
| Bedrock fail → 200 + bedrockError + counts | 100% under test | Per NarrativePort change |
| Zero window → zeros not 5xx | 100% under test | Per Aggregator change |

## Logs & Tracing

| Concern | Approach |
|---------|----------|
| Application logs | U7 StructuredLogger → stdout/stderr JSON |
| Summary GET failures | warn/error; no title dumps at info |
| Bedrock degrade | warn with reason code |
| Distributed tracing | Deferred |

## Dashboards

None this release.
