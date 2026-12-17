# NFR Design — observation diary (u2-foundation)

## Interpretations

- 2026-12-15T20:27:20Z — Session middleware excludes `/api/health`; U2 owns fail-closed secret, U7 owns public health.
- 2026-12-15T20:27:20Z — AuthorizePort is the single C7 enforcement point for feature Units and org admin.

## Deviations

- None.

## Tradeoffs

- 2026-12-15T20:27:20Z — Cookie sessions vs Redis: cookie chosen for NFR5 pilot; C7 API stays stable if store changes later.

## Open questions

- None blocking NFR Design.
