# Monitoring Design — u2-foundation

**Upstream:** `observability-design.md`, `reliability-design.md`, NFR1.7–NFR1.9, NFR4.10–NFR4.13, NFR5.4.  
**Stance:** Pilot auth operability = **structured stdout logs + manual smoke**. No CloudWatch/Prometheus this release.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|----------------|
| Fail-closed without SESSION_SECRET | Auth smoke with secret unset | No session cookie; error response | AC7.1.3 / NFR4.11 |
| Lockout at 5 in-window failures | Login tests | 429 while locked | AC1.2.2 / NFR4.4 |
| authorize peer deny | Unit/API tests | 403 / forbidden | FR4 / NFR4.7 |
| Login p95 (local) | Manual timing / tests | ≤ 800 ms excluding IdP | NFR1.1 |
| Structured auth failure logs | Sample lines / tests | JSON level+message; no secrets | NFR1.7 / NFR4.10 |

## Alerts

| Alert | Condition | Severity | Routes to |
|-------|-----------|----------|-----------|
| (none automated this release) | — | — | Operators watch logs manually (NFR5.4) |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|-----|------------|-------------------|
| Fail-closed when SESSION_SECRET missing | 100% of auth attempts | Per change to SessionGate |
| Lockout engages correctly | 100% under test | Per lockout/login change |
| Peer authorize deny | 100% under test | Per AuthorizePort change |

## Logs & Tracing

| Concern | Approach |
|---------|----------|
| Application logs | U7 StructuredLogger → stdout/stderr JSON |
| Auth/org failures | warn/error with codes; never passwords/secrets/tokens |
| Distributed tracing | Deferred |

## Dashboards

None this release.
