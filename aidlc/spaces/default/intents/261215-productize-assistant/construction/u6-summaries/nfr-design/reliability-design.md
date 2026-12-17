# Reliability Design — u6-summaries

**Upstream:** `reliability-requirements.md` (NFR1.5–NFR1.8, NFR5.4), BR6.3, BR6.5, C4.

## Failure modes

| Fault | Pattern | Outcome |
|-------|---------|---------|
| DB/C8 error on summary GET | Catch → problem details | HTTP 5xx; process stays up (NFR1.5) |
| Empty / zero activity | Success zeros | 200 with zero counts (NFR1.6 / BR6.3) |
| Bedrock fail / timeout | Degrade after counts | 200 + counts (+ optional lists) + `bedrockError: true`; fixed UI banner (NFR1.7 / AC4.1.3) |
| Unauthorized subject | Authorize deny | 403 problem; no payload (NFR1.8) |
| Pilot single host down | Outside Unit | NFR5.4 — no multi-AZ SLA |

## AC4.1.3 preservation

On Bedrock failure the response **must keep** the already-computed `completedCount`, `pendingCount`, `overdueCount` (and any optional list fields the UI uses). Only `narrative` is omitted/null and `bedrockError` is set — never drop counts because the model failed.

## Consistency

- Overdue uses the same start-of-today UTC rule as U3/C8.
- Daily/weekly windows use existing `dailyWindowUtc` / `weeklyWindowUtc` helpers (UTC).
- No persisted WorkSummary row — restart-safe recomputation.
