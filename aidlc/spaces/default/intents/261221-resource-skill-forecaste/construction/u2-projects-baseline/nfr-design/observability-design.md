# Observability Design — u2-projects-baseline

**Upstream:** `observability-requirements.md`.

## Logging

Project routes write structured entries through the existing application logger. [Q3] [NFR5.5]

| Event | Level | Fields |
|---|---|---|
| Database failure | error | operation, userId |
| Denied project request | warn | operation, userId, projectId, status |
| Demo seed result | info | created or unchanged record kind |

Logs omit session secrets, password hashes, Gemini credentials, and the demo password. [NFR5.6]

## Metrics / alerts

No new monitoring service is added.
