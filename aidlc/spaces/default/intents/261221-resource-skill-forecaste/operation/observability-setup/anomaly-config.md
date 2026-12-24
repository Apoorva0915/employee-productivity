# Anomaly Configuration

**Upstream:** `performance-design`, `security-design`, `reliability-design`, `monitoring-design`, and `infrastructure-specification`.

## Decision

No CloudWatch Anomaly Detection model is added. Local delivery has one process and no metrics store. [Q1]

## Local anomaly signals

| Signal | Baseline | Anomaly |
|---|---|---|
| Health | `status` `ok` and `database` true | `database` false or `status` `degraded` |
| Report, tracker, CSV, and matcher latency | p95 under 2 seconds at the reference volume | An over-budget log, or `npm test` p95 at or above 2000 milliseconds |
| Access latency | p95 under 500 milliseconds | Access `durationMs` at or above 500 milliseconds on repeated requests |
| Other forecaster reads and writes | p95 under 1 second | Repeated `durationMs` at or above 1000 milliseconds |
| Advisor | Unavailable result within 30 seconds | A run that stays pending past 30 seconds, or Gemini failures while the key is set |
| Errors | Occasional denied 401 or 403 on unsigned or wrong-persona checks | A burst of `level` `error` lines, or 503 on a previously healthy read |

## Action

A local anomaly uses `alarms.md`. If the local start itself is the cause, follow the Deployment Pipeline rollback runbook: stop the process, return to the earlier commit, and restore a named backup only when the data must return.

## Current local observation

Health was `ok` with `database` true. The production-style process remained Ready.

## Assumptions & Open Questions

None.
