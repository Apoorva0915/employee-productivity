# Observability Design — u1-access-personas

**Upstream:** `observability-requirements.md`.

## Logging

The access module writes structured entries through the existing application logger in `src/lib/logger.ts`. [Q3] [NFR5.4]

| Event | Level | Fields |
|---|---|---|
| Database failure | error | operation, userId |
| Denied access decision | warn | operation, userId, page or projectId, status |
| Refused persona change | warn | operation, actorUserId, targetUserId, status |

Logs omit session secrets, password hashes, and Gemini credentials.

## Metrics / alerts

No new monitoring service is added. Persona changes and ownership reassignments remain visible in the audit trail. [NFR5.5]
