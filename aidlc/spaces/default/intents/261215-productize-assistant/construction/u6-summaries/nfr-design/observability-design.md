# Observability Design — u6-summaries

**Upstream:** `observability-requirements.md` (NFR1.9–NFR1.11, NFR5.3), U7 StructuredLogger, NFR4.7.

## Logging

| Event | Level | Notes |
|-------|-------|-------|
| authorize forbidden on summary GET | warn | actor/target/action; no titles |
| Unexpected handler / C8 error | error | problem id / code; redact bodies |
| Bedrock failure | warn | reason code / `bedrockError`; no title dump |
| Successful GET | optional omit | avoid info spam (NFR1.9) |

Use U7 `StructuredLogger` on boundary failures and Bedrock degrade — no ad-hoc unstructured console for U6 API paths where the helper is available.

## Metrics / alerts

None required this release (NFR1.11 / NFR5.3). Operators rely on logs + Vitest.

## SLI alignment

Pilot SLIs (403 empty, Bedrock → 200+bedrockError, zero window) proven by tests; no live metrics backend.
