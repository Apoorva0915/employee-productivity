# Alarms

**Upstream:** `performance-design`, `security-design`, `reliability-design`, `monitoring-design`, and `infrastructure-specification`.

## Routing

There is no SNS topic, pager, or CloudWatch alarm. Alerts route to the local application log and the operator views in `dashboards.md`. [Q3] One person does this integration. Escalation for a local outage is that person, then the rollback runbook from Deployment Pipeline.

## Alarm definitions

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Application unreachable | Port 3000 is not serving, or `GET /login` does not return 200 | High | Local process terminal |
| Database unavailable | `GET /api/health` returns `database` false, or `status` `degraded` | High | Local application log and health probe |
| Access unavailable | `forecaster_access_unavailable` logged as error | High | Local application log |
| Project, forecast, tracker, report, matcher, or advisor unavailable | `forecaster_*_unavailable` or `forecaster_*_failed` logged as error | High | Local application log |
| Advisor draft unavailable | Advisor run failure, timeout, missing credential, or prompt check logged as error | High | Local application log |
| Over-budget read | `forecaster_report_over_budget` or `forecaster_matcher_over_budget`, or `durationMs` at or above the route budget in `slo-config.md` | Low | Local application log |
| Denied request | `forecaster_access_denied` or a route 401/403 logged as warn | Low | Local application log |
| Advisor rate limit | Sixth advisor run in 10 minutes returns 429 | Low | Local application log |

Thresholds match the approved `monitoring-design` and `performance-design` budgets. An over-budget line is the first local signal that a p95 target is at risk. Health `database` false is the first local signal that availability has failed.

## Current local observation

`GET /api/health` returned `database` true. No high-severity alarm condition was present on this check.

## Assumptions & Open Questions

None.
