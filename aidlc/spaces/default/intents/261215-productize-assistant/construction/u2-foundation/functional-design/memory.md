# Functional Design — observation diary (u2-foundation)

## Interpretations

- 2026-12-15T20:15:42Z — Lockout uses `windowStartedAt` + `failedLoginCount` (restart window after 15m) so AC1.2.2 “within 15 minutes” is implementable without a failure-event table.
- 2026-12-15T20:15:42Z — Org list/assign/remove all call C7 `action: "admin"`; `pilot_admin` role is the allow predicate inside authorize (single path with C7).

## Deviations

- None.

## Tradeoffs

- 2026-12-15T20:15:42Z — Scalar window fields vs appending attempt timestamps; chose window fields for simpler persistence and clear BR2.6 algorithm.

## Open questions

- 2026-12-15T20:15:42Z — IdP vendor remains env/config for NFR/infra (OIDC generic settled).

## Observations

- POC auth uses fail-open SESSION_SECRET fallback; product must fail closed (AC7.1.3 / BR2.1).
- No SSO, lockout, ManagerReportee, authorize module, or pilot admin UI in POC — all greenfield for this Unit.
- Settled: OIDC generic; manager mutate deny via C7; empty reportees ≠ full directory; shell→u1, task UI→u3, health/logs→u7.

## Decisions

- Entity set: User, ManagerReportee, Session only for this Unit.
- C7 authorize is the shared gate for U3/U4/U6; C1 owns HTTP auth + org APIs.
- Screens S1/S5 compose into U1 shells; this Unit owns behaviour and route handlers.

