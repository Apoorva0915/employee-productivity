# SLO Report

**Upstream:** `dashboards`, `alarms`, `slo-config`, `deployment-log`, `test-results` (`load-test-results`), and `incident-plan`.

## Window

There is no 30-day production window. `slo-config.md` measures the local session and the local p95 checks in `npm test`. [Q1]

## Compliance

| SLI | SLO | Evidence | Verdict |
|---|---|---|---|
| Local availability | `GET /api/health` returns `database` true for a healthy local session | Rechecked at 2026-12-24T18:24:31Z: `{"status":"ok","database":true}`. `GET /login` returned 200. | Met |
| Access decision latency | p95 under 500 ms | Node p95 check in `test-results.md` passed | Met |
| Users and audit latency | p95 under 1 s | Node p95 check passed | Met |
| Projects, baseline, and technology latency | p95 under 1 s at about 50 projects | Node p95 check passed | Met |
| Forecast month, write, and month-status latency | p95 under 1 s | Node p95 check passed | Met |
| Tracker, org report, and CSV latency | p95 under 2 s at the reference volume | Node p95 check passed | Met |
| Matcher latency | p95 under 2 s at that volume | Node p95 check passed | Met |
| Advisor timeout | Unavailable within 30 s; matcher stays usable | Advisor tests in `test-results.md` passed | Met |
| Read integrity | Failed load returns 503 and no data | Covered by reliability design and the local runbooks in `incident-plan.md` | Met by design and tests; no live failure observed |
| Audit write integrity | Change and audit entry commit together | Covered by earlier unit monitoring; no live write sample in this stage | Unverified on this live session |
| Live 50-project report | p95 under 2 s on the running app at that volume | Not run. Local `projects` count is 0. `FORECASTER_DEMO_PASSWORD` is unset, so the demo seed was not run. | Unverified |

The Node checks mock catalog and forecast reads at the reference volume. They match the approved Build and Test measurement and the Performance Validation run.

## Error budget

For the local p95 checks, the error budget is the 5 percent of successful requests allowed to exceed the latency target. `slo-config.md` fails the local check when p95 itself meets or exceeds the budget. Those checks passed, so no p95 error budget was consumed on the recorded run. [Q1]

Availability on the local session has no monthly percentage target. A health probe with `database` false is an immediate local failure, not a budget burn. The current probe is healthy.

No monthly burn rate is reported. Inventing one would contradict the local window in `slo-config.md`.

## Live samples from Performance Validation

`test-results.md` recorded 20 sequential samples on the running `npm start` process: health p95 19.9 ms, login p95 5.6 ms, no failed request.

## Alarm state

`alarms.md` names process, database, unavailable reads, over-budget reads, denied requests, and advisor rate limit. The current check found no high-severity condition: port 3000 is serving, and health reports `database` true.

## Assumptions & Open Questions

None.
