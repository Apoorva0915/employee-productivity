# Observability Requirements — u1-access-personas

| ID | Requirement |
|---|---|
| NFR5.4 | Access failures and denied access decisions are logged with the existing application logger. Logs do not contain session secrets, password hashes, or Gemini credentials. An operator can see database failures, refused persona changes, and denied access decisions in that log. |
| NFR5.5 | Persona changes and ownership reassignments are recorded in the insert-only audit log. |

## Assumptions & Open Questions

None.
