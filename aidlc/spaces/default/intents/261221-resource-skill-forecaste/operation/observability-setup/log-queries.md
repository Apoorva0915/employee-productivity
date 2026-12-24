# Log Queries

**Upstream:** `performance-design`, `security-design`, `reliability-design`, `monitoring-design`, and `infrastructure-specification`.

## Retention and aggregation

Structured JSON stays on the local process standard output for the local session. No log aggregator is added. [Q4] `src/lib/logger.ts` writes one JSON object per line with `ts`, `level`, and `message`.

Do not copy log output into a committed file. Logs omit session secrets, password hashes, Gemini credentials, the Gemini URL, note text, skills text, and advisor draft text. [security-design]

## Local queries

Run these against the `npm start` or `npm run dev` terminal output, or against a local capture of that output.

| Purpose | What to look for |
|---|---|
| Errors | Lines with `"level":"error"` |
| Warnings | Lines with `"level":"warn"` |
| Database probe failure | `health database probe failed` |
| Access failure | `forecaster_access_unavailable` |
| Denied access | `forecaster_access_denied` |
| Report or matcher latency | `forecaster_report_request` or `forecaster_matcher_request`, then the `durationMs` field |
| Over-budget read | `forecaster_report_over_budget` or `forecaster_matcher_over_budget` |
| Advisor failure | `forecaster_advisor_run_failed` or `forecaster_advisor_decision_failed` |
| Forecast or project failure | `forecaster_forecast_unavailable`, `forecaster_projects_unavailable`, or `forecaster_month_status_failed` |

On Windows PowerShell, a local capture can be filtered with `Select-String` for `"level":"error"` or for a message name above.

## Health query

`GET /api/health` is the availability query. A healthy local session returns `{"status":"ok","database":true}`.

## Assumptions & Open Questions

None.
