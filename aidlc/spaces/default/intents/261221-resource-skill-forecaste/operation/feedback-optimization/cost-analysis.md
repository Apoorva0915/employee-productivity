# Cost Analysis

**Upstream:** `dashboards`, `alarms`, `slo-config`, `deployment-log`, `test-results` (`load-test-results`), and `incident-plan`.

## Scope

`deployment-log.md` and `infrastructure-specification` keep delivery local. There is no AWS account, Cost Explorer, Trusted Advisor, or staging and production bill. [Q2]

## Current cost drivers

| Driver | What runs | Cost note |
|---|---|---|
| Local machine | One Next.js process from `npm start` | Developer machine time only |
| PostgreSQL | Docker Compose `pgvector/pgvector:pg16` on host port 5440 | Local container. No managed database fee |
| Gemini | Existing `invokeGemini` on an advisor run | Used only when an advisor run is requested. The matcher does not call Gemini |
| Observability | Health, process log, Compose readiness | No CloudWatch, X-Ray, or log-ingest charge. See `dashboards.md` |

`slo-config.md` and `test-results.md` show the local checks stayed inside the approved budgets. No capacity increase is recommended from this run.

## Optimization

Keep the current local topology. [Q2]

- Do not add a cloud account to create a Cost Explorer review.
- Do not keep Gemini calls running outside an advisor request.
- Do not add a dashboard, tracing service, or log aggregator that would create a new paid path.
- Do not run the demo seed while `FORECASTER_DEMO_PASSWORD` is unset.

Trusted Advisor is not applicable. There is no AWS account to review.

## Assumptions & Open Questions

None.
