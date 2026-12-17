<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-12-15T17:15:48Z — Plan keeps ViewingPickerSlot empty this Unit so POC open UserPicker is not promoted into chrome (NFR4.2); U2/U3 will fill the slot later.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
- 2026-12-15T17:15:48Z — AuthShell as separate export vs AppShell mode prop; matches NFR design advisory follow-up.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
