<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-15T17:36:16Z — No FD questions; C5, US7.1 ACs, OpsFoundation catalogue, and NFR1/NFR5 already settle health shape, unauthenticated probe, and JSON log fields.
- 2026-12-15T17:36:16Z — Modelled HealthReport and StructuredLogEntry as non-persisted views (domain catalogue entities: []); AC7.1.3 handed to u2-foundation per story map.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
- 2026-12-15T17:36:16Z — Kept HTTP 200 + degraded JSON (C5) over 503 for DB-down so LB can tell process-up from process-down; process-down remains TCP failure.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
