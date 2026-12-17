# Observability Requirements — u3-tasks

**Upstream:** `functional-spec.md`, `requirements.md` (NFR1, NFR4, NFR5), U7 logging helper, AC7.1.2.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.6 | Task boundary failures (401/403/422/5xx) shall emit structured logs via the U7 helper when useful for ops. | JSON with `level`, `message`, `ts`; `requestId` when available; no full task title dumps at info (NFR4.8). | Spot-check authorize deny / validation fail paths. | NFR1, AC7.1.2 |
| NFR1.7 | Successful CRUD need not spam info logs; authorization denials and unexpected 5xx shall be visible. | At least `warn`/`error` on 403 authorize deny at HTTP edge and uncaught handler errors. | Code review of call sites. | NFR1 |
| NFR1.8 | No dedicated task metrics backend this release. | Operators use logs + Vitest; no CloudWatch/Prometheus mandate (NFR5). | NFR5. | NFR1, NFR5 |
| NFR5.3 | Alerting. | No automated pager for task API failures this release. | NFR5. | NFR5 |

## SLI / SLO (pilot)

| SLI | SLO (pilot) |
|-----|-------------|
| authorize deny returns 403 with empty body | 100% of peer/manager-mutate attempts under test |
| Empty list returns `[]` not 5xx | 100% under test (BR3.3) |
| Overdue matches start-of-today UTC rule | 100% of projector unit tests |

## Out of scope

- Health endpoint — **u7-ops**
- Distributed tracing — deferred beyond pilot
