# Observability Requirements — u2-foundation

**Upstream:** `functional-spec.md`, `requirements.md` (NFR1, NFR4), U7 logging helper (OpsFoundation), AC7.1.2.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.7 | Auth and org boundary failures shall emit structured logs via the U7 helper. | JSON with `level`, `message`, `ts`; `requestId` when available; no secrets (NFR4.10). | Spot-check failed login / SSO / 403 paths. | NFR1, AC7.1.2 |
| NFR1.8 | Successful auth need not spam info logs; failures and lockouts shall be visible. | At least `warn`/`error` on lockout set, SSO failure, authorize forbidden at HTTP edge when useful for ops. | Code review of call sites. | NFR1 |
| NFR1.9 | No dedicated auth metrics backend this release. | Operators use logs + manual verification; no CloudWatch/Prometheus mandate (NFR5). | NFR5. | NFR1, NFR5 |
| NFR5.4 | Alerting. | No automated pager for auth failures this release. | NFR5. | NFR5 |

## SLI / SLO (pilot)

| SLI | SLO (pilot) |
|-----|-------------|
| Fail-closed when SESSION_SECRET missing | 100% of auth attempts |
| Lockout engages at 5 in-window failures | 100% under test |
| authorize denies peer access | 100% of peer attempts under test |

## Out of scope

- Health endpoint — **u7-ops**
- Distributed tracing — deferred beyond pilot
