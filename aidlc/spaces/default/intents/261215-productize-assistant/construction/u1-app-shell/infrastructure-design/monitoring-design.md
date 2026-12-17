# Monitoring Design — u1-app-shell

**Upstream:** `logical-components.md`, `performance-design.md`, NFR1 owned by u7-ops.  
**Stance:** No dedicated APM for chrome this release; rely on local verification and future app-level health (U7).

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|--------|--------|-----------|----------------|
| Shell first paint / FCP (local) | Manual Lighthouse or DevTools on shell route | ≤ 2 s warm local (NFR3.1) | Chrome must not block feature work |
| Domain import violations | Unit test / lint guard on shell path | 0 imports from `@/lib` domain | NFR3.4 isolation |
| FOUC / dark flash | Visual smoke on load | None (light tokens only) | NFR3.2 |

## Alerts

| Alert | Condition | Severity | Routes to |
|-------|-----------|----------|-----------|
| (none automated this release) | — | — | Pilot uses manual/local; CloudWatch alarms out of scope (Q6) |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|-----|------------|-------------------|
| Chrome interactive on local warm load | 95% of smoke checks ≤ 2 s | Per release / PR smoke |
| Shell a11y smoke (skip link + keyboard nav) | Pass on checklist | Per shell change |

## Logs & Tracing

| Concern | Approach |
|---------|----------|
| Shell runtime logs | None required; shell is presentational |
| App request logs / health | Owned by u7-ops (NFR1) — not duplicated here |
| Tracing | Not applicable to CSS/layout chrome |

## Dashboards

None for U1 this release. Optional later: include shell bundle size in app build report when CI exists.
