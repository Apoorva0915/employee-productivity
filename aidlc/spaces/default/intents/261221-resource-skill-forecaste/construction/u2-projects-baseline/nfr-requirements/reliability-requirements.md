# Reliability Requirements — u2-projects-baseline

**Upstream:** `functional-spec.md`, `rules.md`, `requirements.md`.

| ID | Requirement |
|---|---|
| NFR5.1 | The demo seed creates the technology catalog, Phoenix, and its baseline in the seed transaction. If that write fails, none of those new records remain. Reseeding does not duplicate or overwrite existing records and does not move the demo submission. |
| NFR5.2 | When the database fails, project reads return 503 and no project data. A failed load is not shown as an empty list. [Q2] |
| NFR5.3 | When the month-status contribution is absent, Projects still loads and shows each forecast-window month as Not started. |
| NFR5.4 | Local recovery is a manual return to an earlier commit and a locally restored database. |
| NFR5.7 | This unit performs no forecast write and writes no audit entry, so it has no forecast change paired with an audit entry. |

## Assumptions & Open Questions

None.
