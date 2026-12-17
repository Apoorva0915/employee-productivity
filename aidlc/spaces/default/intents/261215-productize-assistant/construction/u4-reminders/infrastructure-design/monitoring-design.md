# Monitoring Design — u4-reminders

**Upstream:** `observability-design.md`, `reliability-design.md`, `performance-design.md`, NFR1.1–NFR1.14, NFR5.3–NFR5.4.  
**Stance:** Pilot reminder/digest operability = **structured stdout logs + Vitest + manual smoke**. No CloudWatch/Prometheus this release.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|----------------|
| Self reminder GET p95 | Manual timing / tests | ≤ 500 ms | NFR1.1 |
| Cross-user reminder GET p95 | Manual timing / tests | ≤ 600 ms | NFR1.2 |
| Per-user digest send (mock) | Unit timing | ≤ 200 ms | NFR1.4 |
| Peer / unauthorized subject | API tests | 403; no items | NFR4.2 / NFR4.3 |
| Empty pending | API tests | 200 `{ items: [] }` | NFR1.7 / BR4.3 |
| Skip zero-pending digest | Unit tests | no email, no ReminderRun | NFR1.8 / BR4.5 |
| Same-UTC-day rematch | Unit tests | skip second send | NFR1.10 / BR4.10 |
| Legacy digest HTTP gone | Route/build tests | no open session blast | NFR4.4 |
| Digest aggregate log | Sample / logger mock | `sent` / `skipped` | NFR1.13 |

## Alerts

| Alert | Condition | Severity | Routes to |
|-------|-----------|----------|-----------|
| (none automated this release) | — | — | Operators watch logs manually (NFR5.3) |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|-----|------------|-------------------|
| authorize deny returns 403 with no items | 100% under test | Per ReminderAuthorizeGate / route change |
| Empty pending is success | 100% under test | Per projector / GET change |
| Zero-pending skip + day idempotency | 100% under test | Per DigestRunner change |

## Logs & Tracing

| Concern | Approach |
|---------|----------|
| Application logs | U7 StructuredLogger → stdout/stderr JSON |
| Reminder GET failures | warn/error; no title dumps at info |
| Digest runs | info aggregate; per-user warn on send fail |
| Distributed tracing | Deferred |

## Dashboards

None this release.
