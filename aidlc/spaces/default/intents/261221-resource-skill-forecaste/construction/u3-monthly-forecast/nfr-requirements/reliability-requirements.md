# Reliability Requirements — u3-monthly-forecast

**Upstream:** `functional-spec.md`, `rules.md`, `requirements.md`.

| ID | Requirement |
|---|---|
| NFR5.1 | A forecast change and its audit entry succeed or fail together. Forecast authorizes the change, then writes the change and calls the audit append in the same transaction. |
| NFR5.2 | When the database fails, a forecast read returns 503 and no forecast data. A write returns 503, leaves the previously saved draft unchanged, and writes no audit entry. [Q2] |
| NFR5.3 | Submitting the same draft twice returns the already submitted month and does not create a second submitted version. |
| NFR5.4 | Reseeding does not duplicate the demo submission and does not move it onto the new first month. |
| NFR5.7 | A failed forecast save leaves the previous saved draft and writes no audit entry. Manual restore of an earlier commit and database is local delivery, recorded under NFR9. |

## Assumptions & Open Questions

None.
