<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
2026-12-16T13:52:00Z — U4 NFR Requirements scoped to C3 in-app GET + C9 digest library + ReminderRun; blast privilege deferred to U5 (NFR4.4–NFR4.5); Task reads only via C8; real email transport required (BR4.6).

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
2026-12-16T13:52:00Z — Cross-user reminder GET budget NFR1.2 (600 ms) above self NFR1.1 (500 ms) for C7 headroom; per-user digest NFR1.4 allows 3 s wall for real transport while mock path stays tight.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
