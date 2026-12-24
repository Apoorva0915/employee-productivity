# Reliability Requirements — u5-matcher-advisor

**Upstream:** `functional-spec.md`, `rules.md`, `requirements.md`.

| ID | Requirement |
|---|---|
| NFR5.1 | Forecast write and audit atomicity is owned by u3-monthly-forecast. This unit stores no forecast rows. Accepting, accepting with edits, or rejecting an advisor draft does not change forecast rows. An advisor run, edit, or decision and its AI log entry succeed or fail together. If the database cannot store the change, the previous saved data remains and the user is told the save failed. |
| NFR5.2 | When the database fails, a matcher or advisor read returns 503 and no data. A failed load is not shown as an empty result. |
| NFR5.3 | When Gemini fails, times out, or returns output that is not a summary, recommendations, and training outline, the advisor says the draft is unavailable and offers another try. The matcher on the same page stays usable. No forecast data changes. |
| NFR5.4 | An empty matcher result is distinct from a failed load. When there is no submitted demand and no submitted release, the screen says there is no submitted data. |
| NFR6.2 | A user can start at most 5 advisor runs in 10 minutes. The sixth run returns 429, starts no Gemini call, and leaves the matcher usable. |
| NFR6.3 | A later decision on a run that is already decided, still drafting, unavailable, missing, or without a valid draft returns 409 and stores nothing. The first decision stays. |

## Assumptions & Open Questions

None.
