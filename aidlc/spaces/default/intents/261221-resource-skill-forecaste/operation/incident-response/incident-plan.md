# Incident Plan

**Upstream:** `dashboards`, `alarms`, `reliability-design`, `security-design`, and `infrastructure-specification`.

## Scope

This plan covers the local Employee Productivity Assistant with the Project Forecaster features. `infrastructure-specification` keeps delivery local. There is no staging or production incident commander rotation.

## Likely failure modes

[Q1]

| Failure | First signal | Runbook |
|---|---|---|
| Local process not serving | Port 3000 down, or login not 200 | RB1 |
| Database unavailable | `GET /api/health` `database` false | RB2 |
| Fail-closed 503 read | `forecaster_*_unavailable` or `forecaster_*_failed` | RB3 |
| Advisor draft unavailable | Advisor timeout or Gemini failure; matcher still usable | RB4 |
| Failed start after a new commit | Health, login, or a previously working screen fails | RB5 |

## Severity

| Level | Local meaning | Response |
|---|---|---|
| High | Process down, database unavailable, or a previously working signed-in screen fails after a new commit | Start the matching runbook immediately |
| Low | Denied request, over-budget read, or advisor rate limit | Record it. Repair only if it blocks the local session |

A 401 or 403 on an unsigned or wrong-persona request is expected, matching `security-design`.

## Detection

Use `dashboards.md` and `alarms.md`: `GET /api/health`, the process terminal, Compose `pg_isready`, and the structured application log.

## Response

1. Identify the failure from health and the log.
2. Run the matching runbook.
3. Recheck `GET /api/health` and `GET /login`.
4. If the new commit is the cause, use RB5.
5. Record the timeline: detection, action, and result.

There is no automated remediation. [Q3]

## Communication

The local operator records the timeline in the process notes. There is no external status page. [Q4]

## RTO and RPO

RTO is the local restart or rollback: stop, restore or check out, start, and recheck health. RPO is the last named backup when data must return; otherwise the Compose volume is kept. [Q5]

## Post-incident review

A high-severity local incident gets a short review after recovery: timeline, root cause, and the prevention step. Keep the review in the process notes. Do not include secrets or personal data.

## Current local observation

At 2026-12-24T18:04:56Z, `GET /api/health` returned `{"status":"ok","database":true}`. No incident was open.

## Assumptions & Open Questions

None.
