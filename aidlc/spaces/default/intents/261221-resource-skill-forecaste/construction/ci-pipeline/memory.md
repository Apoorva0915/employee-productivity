<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-24T15:10:08Z — treated the missing pipeline as a creation need rather than a skip; the team deferred CI/CD cadence, and the stage still runs when no pipeline exists. GitHub Actions matches the GitHub remote.
- 2026-12-24T15:10:08Z — used the Build and Test commands as the merge gates: migrate, type check, `npm test`, and `npm run build`. No numeric coverage floor, matching the affirmed team posture.

## Deviations
- 2026-12-24T15:10:08Z — did not gate on `next lint`; no ESLint configuration file is present and `next lint` is interactive. Team practice still wants lint green once that configuration exists.
- 2026-12-24T15:10:08Z — added no artifact repository; delivery stays manual and local, and no container or package is published.

## Tradeoffs
- 2026-12-24T15:10:08Z — CI PostgreSQL uses port 5432 on the runner while local Compose keeps host port 5440; the workflow sets its own `DATABASE_URL` so local port mapping stays unchanged.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->

