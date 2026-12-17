<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-15T17:48:38Z — No NFR Design questions; patterns follow C5 + NFR requirement IDs; health middleware exclude called out for U2 coordination.
- 2026-12-15T17:48:38Z — Reuse brownfield `logger` + health route shapes; design adds explicit 2s probe timeout and session bypass contract.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
- 2026-12-15T17:48:38Z — No health response caching (fresh DB flag) vs lower LB load; chose freshness for pilot correctness.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
