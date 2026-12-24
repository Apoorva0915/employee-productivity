<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-24T17:56:10Z — treated the local Next.js process, structured logger, and `GET /api/health` as the observable surface; every unit `monitoring-design` adds no CloudWatch, aggregator, or tracing service.

## Deviations
- 2026-12-24T17:56:10Z — wrote local operator views, log queries, and timing records instead of CloudWatch dashboards, Logs Insights queries, and X-Ray configuration; those AWS services are absent from the approved infrastructure.

## Tradeoffs
- 2026-12-24T17:56:10Z — kept the approved p95 and local-session windows instead of inventing a 30-day production SLO; there is no production environment to measure.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

