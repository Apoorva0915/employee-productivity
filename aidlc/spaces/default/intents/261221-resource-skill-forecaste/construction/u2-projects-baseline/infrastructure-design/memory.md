<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-23T22:47:00Z — Projects and baseline stay on the existing local Next.js application and Docker Compose PostgreSQL, with the existing application logger and no new monitoring service.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-23T22:47:00Z — The technologies route names the same activity check as the project route, so an inactive or unknown project returns 404 before authorizeProject.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-23T22:47:00Z — Project reads are not cached, because a later ownership or seed change must be visible on the next request.
- 2026-12-23T23:03:00Z — The backup and restore both name productivity_assistant, the database Compose and DATABASE_URL use.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
