# Observability Design — u4-reminders

**Upstream:** `observability-requirements.md` (NFR1.12–NFR1.14, NFR5.3), U7 StructuredLogger, NFR4.8.

## Logging

| Event | Level | Notes |
|-------|-------|-------|
| authorize forbidden on reminder GET | warn | actor/target/action; no titles |
| Unexpected handler / Prisma error | error | problem id / code; redact bodies |
| Digest run complete | info | `sent`, `skipped`, optional failure count |
| Per-user send failure | warn | userId; avoid dumping all titles |
| Successful GET | optional omit | avoid info spam (NFR1.12) |

Use U7 `StructuredLogger` on boundary failures and digest aggregates — no ad-hoc unstructured console for U4 API/job paths.

## Metrics / alerts

None required this release (NFR1.14 / NFR5.3). Operators rely on logs + Vitest.

## SLI alignment

Pilot SLIs (403 empty items, empty `{ items: [] }`, skip-empty, same-day idempotency) are proven by tests; no live metrics backend.
