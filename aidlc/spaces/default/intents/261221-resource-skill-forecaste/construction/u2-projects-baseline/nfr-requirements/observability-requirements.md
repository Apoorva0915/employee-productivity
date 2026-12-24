# Observability Requirements — u2-projects-baseline

**Upstream:** `functional-spec.md`, `requirements.md`.

| ID | Requirement |
|---|---|
| NFR5.5 | Project read failures and denied project requests are logged with the existing application logger. Logs do not contain session secrets, password hashes, or Gemini credentials. |
| NFR5.6 | The demo seed logs whether catalog records were created or left unchanged. It does not log a password. |

## Assumptions & Open Questions

None.
