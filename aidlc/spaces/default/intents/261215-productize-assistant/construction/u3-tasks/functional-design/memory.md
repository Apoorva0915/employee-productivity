# Functional Design — observation diary (u3-tasks)

## Interpretations

- 2026-12-16T11:44:15Z — Overdue stays derived (UTC start-of-today); not a Task.status value.
- 2026-12-16T11:44:15Z — Manager view is read-only via C7; mutate remains owner-only.
- 2026-12-16T11:44:15Z — Picker data from U2 reportees; US3.1 banner hosted here, data from U4.

## Deviations

- None.

## Tradeoffs

- 2026-12-16T11:44:15Z — Keep C2 `subjectUserId` query param with mandatory authorize rather than path-scoped resources.

## Open questions

- None blocking FD.
