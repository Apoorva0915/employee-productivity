# Monitoring Design — u7-ops

**Upstream:** `observability-design.md`, `reliability-design.md`, NFR1.x / NFR5.4, C5.  
**Stance:** Pilot operability = **health JSON + structured stdout logs**. No CloudWatch/Prometheus this release.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|----------------|
| Health `status` / `database` | `GET /api/health` | `ok` / `true` when Postgres up | AC7.1.1 / NFR1.5 |
| Health latency | Manual timing / tests | p95 ≤ 500 ms when DB up (NFR1.1) | LB/operator usability |
| Probe timeout behaviour | Fault test (stop Postgres) | ≤ 2 s then `degraded` (NFR1.2/NFR1.6) | Avoid hung requests |
| Structured log shape | Logger unit tests / sample lines | JSON with `level` + `message` | AC7.1.2 / NFR1.9 |

## Alerts

| Alert | Condition | Severity | Routes to |
|-------|-----------|----------|-----------|
| (none automated this release) | — | — | Operators watch health + logs manually (NFR5.4) |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|-----|------------|-------------------|
| Valid health JSON with required fields | 100% of handled requests | Per smoke / `npm test` |
| Correct DB flag under fault injection | 100% in degraded test | Per change to health route |
| Logger emits JSON on failure paths | Convention enforced in unit tests | Per logger / API change |

## Logs & Tracing

| Concern | Approach |
|---------|----------|
| Application logs | StructuredLogger → stdout/stderr JSON |
| Health path | Optional warn/error on probe failure; body stays secret-free |
| Distributed tracing | Deferred |

## Dashboards

None this release. Optional later: scrape `/api/health` into a status page when CI/hosting exists.
