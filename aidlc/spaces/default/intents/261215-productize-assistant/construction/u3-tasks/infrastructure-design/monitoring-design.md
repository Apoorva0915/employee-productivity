# Monitoring Design — u3-tasks

**Upstream:** `observability-design.md`, `reliability-design.md`, `performance-design.md`, NFR1.6–NFR1.12, NFR5.3–NFR5.4.  
**Stance:** Pilot task operability = **structured stdout logs + Vitest + manual smoke**. No CloudWatch/Prometheus this release.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|----------------|
| Self list p95 (local) | Manual timing / tests | ≤ 500 ms | NFR1.1 / performance-design |
| Cross-user list p95 | Manual timing / tests | ≤ 600 ms | NFR1.2 |
| CRUD p95 | Manual timing / tests | ≤ 500 ms | NFR1.3 |
| Peer / manager-mutate deny | API tests | 403; no task payload | NFR4.2 / NFR4.4 / NFR4.5 |
| Empty list | API/UI tests | 200 `[]` | NFR1.10 / BR3.3 |
| Overdue UTC rule | Unit tests | matches start-of-today UTC | NFR1.4 / BR3.2 |
| Structured deny/error logs | Sample lines / tests | JSON level+message; no title dumps | NFR1.6 / NFR4.8 |

## Alerts

| Alert | Condition | Severity | Routes to |
|-------|-----------|----------|-----------|
| (none automated this release) | — | — | Operators watch logs manually (NFR5.3) |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|-----|------------|-------------------|
| authorize deny returns 403 empty | 100% under test | Per TaskAuthorizeGate / route change |
| Empty list is success | 100% under test | Per list handler change |
| Overdue projection correct | 100% under test | Per OverdueProjector / date helper change |

## Logs & Tracing

| Concern | Approach |
|---------|----------|
| Application logs | U7 StructuredLogger → stdout/stderr JSON |
| Task boundary failures | warn/error with codes; no task title dumps at info |
| Distributed tracing | Deferred |

## Dashboards

None this release.
