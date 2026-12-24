# Observability Requirements — u4-tracker-report

**Upstream:** `functional-spec.md`, `requirements.md`.

| ID | Requirement |
|---|---|
| NFR5.5 | Tracker, report, and CSV read failures, refused access, matcher failures, and database failures are logged with the existing application logger. Logs do not contain session secrets, password hashes, Gemini credentials, note text, or skills text. |
| NFR5.6 | A failed navigation count is logged. The log does not include a password. |
| NFR1.5 | Each tracker, org-report, and CSV request logs its elapsed milliseconds with the existing application logger. A local check at about 50 projects, 3 months, and about 10 rows per month confirms that 95 percent of those requests return in under 2 seconds. A request that exceeds 2 seconds is logged as over budget. |

## Assumptions & Open Questions

None.
