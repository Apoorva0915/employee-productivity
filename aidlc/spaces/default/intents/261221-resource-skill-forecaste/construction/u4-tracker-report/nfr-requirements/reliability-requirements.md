# Reliability Requirements — u4-tracker-report

**Upstream:** `functional-spec.md`, `rules.md`, `requirements.md`.

| ID | Requirement |
|---|---|
| NFR5.1 | Forecast write and audit atomicity is owned by u3-monthly-forecast. This unit stores no forecast rows and writes no audit entry. Tracker and report reads leave saved forecast data unchanged. |
| NFR5.2 | When the database fails, a tracker, report, or CSV read returns 503 and no data. A failed load is not shown as an empty result. |
| NFR5.3 | When the matcher slot is empty, the report still loads and every addition in the filtered demand is Unclassified. After the matcher is registered, a matcher failure returns 503 and no report data. |
| NFR5.4 | An empty report is distinct from a failed load. CSV remains available when the report says there is no submitted data for that selection. |
| NFR5.7 | When the navigation count cannot be read, the count stays unset. A failed count does not show zero in place of the missing count. |

## Assumptions & Open Questions

None.
