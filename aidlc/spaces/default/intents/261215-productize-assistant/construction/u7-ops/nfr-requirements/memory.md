<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-15T17:41:35Z — No NFR questions; pilot targets from NFR1/NFR4/NFR5, C5, and FD BR7.x suffice for measurable health/log requirements.
- 2026-12-15T17:41:35Z — Probe timeout budget PERF-7.2 (≤2s) recorded as pilot default from reviewer note on hung DB; AC7.1.3 security remains U2.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
- 2026-12-15T17:41:35Z — Chose stdout JSON helper over Pino/Winston to keep pilot deps flat (NFR5); can upgrade later without changing C5.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
