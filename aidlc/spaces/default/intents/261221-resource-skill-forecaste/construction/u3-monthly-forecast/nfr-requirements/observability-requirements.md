# Observability Requirements — u3-monthly-forecast

**Upstream:** `functional-spec.md`, `requirements.md`.

| ID | Requirement |
|---|---|
| NFR5.5 | Forecast read failures, refused writes, and database failures are logged with the existing application logger. Logs do not contain session secrets, password hashes, Gemini credentials, note text, or skills text. |
| NFR5.6 | The demo seed logs whether the first-month submission was created or left unchanged. It does not log a password. |

## Assumptions & Open Questions

None.
