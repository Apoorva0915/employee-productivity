<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-24T15:32:00Z — treated CD as a local recreate procedure; GitHub Actions stays CI-only, matching the affirmed manual and local delivery practice.
- 2026-12-24T15:32:00Z — used the unit rollback notes: default rollback keeps the database volume, and a wipe happens only when the named backup exists.

## Deviations
- 2026-12-24T15:32:00Z — added no automated CD workflow, no staging promotion, and no feature-flag service; those environments and services are not in the repository.

## Tradeoffs
- 2026-12-24T15:32:00Z — recreate causes a short local outage while the process restarts; that is acceptable for a single local machine with no load balancer.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

