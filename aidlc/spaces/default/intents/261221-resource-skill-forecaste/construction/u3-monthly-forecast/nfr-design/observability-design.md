# Observability Design — u3-monthly-forecast

**Upstream:** `observability-requirements.md`, `functional-spec.md`.

## Logging

Forecast read failures, refused writes, and database failures are structured entries from the existing application logger. No new monitoring service is added. [Q3] [NFR5.5]
Each forecast read or write error log includes `projectId`, `month`, `actorUserId`, the action, and the outcome, so a refused or rolled-back save can be traced to the user action.
Logs do not contain session secrets, password hashes, Gemini credentials, note text, or skills text.

## Seed

The demo seed logs whether the first-month submission was created or left unchanged. It does not log a password. [NFR5.6]

## Assumptions & Open Questions

None.
