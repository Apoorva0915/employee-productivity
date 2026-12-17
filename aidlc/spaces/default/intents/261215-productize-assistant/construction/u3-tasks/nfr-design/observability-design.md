# Observability Design — u3-tasks

**Upstream:** `observability-requirements.md` (NFR1.6–NFR1.8, NFR5.3), U7 StructuredLogger, NFR4.8.

## Logging

| Event | Level | Notes |
|-------|-------|-------|
| authorize forbidden on task API | warn | actor/target/action; no task titles |
| Validation fail (blank title) | info/warn | reason code; no PII dump |
| Unexpected handler / Prisma error | error | problem id / code; redact bodies |
| Successful CRUD | optional omit | avoid info spam at pilot (NFR1.7) |

Use U7 `StructuredLogger` only on boundary failures — no ad-hoc unstructured console for U3 API paths.

## Metrics / alerts

None required this release (NFR1.8 / NFR5.3). Operators rely on logs + Vitest.

## SLI alignment

Pilot SLIs (403 empty body, empty `[]`, overdue UTC rule) are proven by tests; no live metrics backend.
