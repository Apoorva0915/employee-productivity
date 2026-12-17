# Observability Requirements — u7-ops

**Upstream:** `functional-spec.md` (WF3), `rules.md` (BR7.4–BR7.5), `requirements.md` (NFR1), AC7.1.2.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.9 | Structured application logs at integration boundaries. | JSON lines with at least `level` and `message`; include `ts`; include `requestId` when available. | Assert logger output shape in unit tests; spot-check failed API paths. | NFR1, AC7.1.2 |
| NFR1.10 | Shared logging helper is the convention for Units that log. | Single helper module (OpsFoundation) used by touched server paths; no ad-hoc unstructured `console.log` for boundary errors on paths this Unit owns or documents. | Code review / existing POC `log` helper alignment. | BR7.5, NFR1 |
| NFR1.11 | Health is the primary liveness/readiness signal for the pilot. | Operators use `GET /api/health`; no mandatory metrics backend (CloudWatch/Prometheus) this release. | Demo / bolt-plan B5. | NFR1, NFR5 |
| NFR1.12 | Log levels. | Support at least `info`, `warn`, `error` (and `debug` optional); errors on boundary failures use `error` (or `warn` for degraded-but-handled). | Helper API + call sites. | AC7.1.2 |
| NFR5.4 | Alerting. | No automated pager/alert pipeline required this release; operators watch health + logs manually. | NFR5. | NFR5 |

## SLI / SLO (pilot)

| SLI | SLO (pilot) |
|-----|-------------|
| Health returns valid JSON with required fields | 100% of handled requests |
| Health reflects DB connectivity correctly | 100% under test fault injection |
| Structured log on documented boundary failure paths | Required for U7 helper + call-site convention |

## Out of scope

- Distributed tracing (OpenTelemetry) — deferred beyond pilot.
- Centralized log aggregation — deferred (NFR5).
