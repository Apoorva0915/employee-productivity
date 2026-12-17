# Monitoring Design — u5-digest-worker

**Upstream:** `observability-design.md`, `reliability-design.md`, `performance-design.md`, NFR1.x, NFR5.3.  
**Stance:** Pilot operability = **structured stdout logs + Vitest**. No CloudWatch alarms this release.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|----------------|
| Deny path latency | Timed tests | p95 ≤ 50 ms | NFR1.1 |
| Accept overhead excl. C9 | Timed mock C9 | p95 ≤ 100 ms | NFR1.2 |
| Missing/wrong token | API tests | 401; no C9 | NFR4.1 |
| Session-only caller | API tests | 401; no C9 | NFR4.2 / AC3.2.3 |
| Unset env token | Config tests | All POSTs 401 | NFR1.7 |
| C9 success passthrough | Unit tests | 202 sent/skipped match | NFR1.6 |
| C9 hard fail | Unit tests | 5xx problem; not empty 202 | NFR1.5 |

## Alerts

| Alert | Condition | Severity | Routes to |
|-------|-----------|----------|-----------|
| (none automated this release) | — | — | Operators watch logs (NFR5.3) |

## Logs & Tracing

| Concern | Approach |
|---------|----------|
| Auth deny | warn + reason code; never raw token |
| Job success | info with sent/skipped |
| C9 failure | error with safe detail |
| Distributed tracing | Deferred |
