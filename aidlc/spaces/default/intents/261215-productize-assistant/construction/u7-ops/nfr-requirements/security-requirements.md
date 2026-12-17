# Security Requirements — u7-ops

**Upstream:** `functional-spec.md`, `rules.md` (BR7.3–BR7.5), `requirements.md` (NFR1, NFR4), C5.  
**Unit kind:** service — operability only; SESSION_SECRET fail-closed remains U2 (AC7.1.3).

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR4.1 | Health JSON shall not leak secrets, connection strings, credentials, or stack traces. | Response body limited to `status` and `database` (per C5); no env dumps, no Prisma error text in the JSON body. | NFR4, NFR1, C5 |
| NFR4.2 | Health endpoint shall remain callable without an end-user session (operators / LB). | No session cookie or bearer required for `GET /api/health` (BR7.3). | NFR1, C5 |
| NFR4.3 | Structured logs shall avoid writing secrets (passwords, SESSION_SECRET, raw auth cookies, API keys) into log lines. | Logging helper and callers must not pass secret values in `message` / meta; redact if a boundary error might include them. | NFR4, NFR1 |
| NFR4.4 | Health probe shall use the application’s existing DB client configuration (env-based), never hardcoded credentials. | Connection via Prisma/`DATABASE_URL` (or equivalent env); no credentials in source. | NFR4 |
| NFR4.5 | Unauthenticated health must not become a privileged control plane. | Health is read-only status; no mutate, no admin actions, no user enumeration beyond boolean DB flag. | NFR4, U7 boundaries |

## Threat considerations

| Threat | Mitigation in U7 |
|--------|------------------|
| Information disclosure via health | NFR4.1 — minimal JSON |
| Log secret exfiltration | NFR4.3 — no secrets in log meta |
| Abuse of open health as attack surface | NFR4.5 — read-only; rate-limit left to platform if needed later |
| Credential hardcoding | NFR4.4 |

## Not owned by U7

- SESSION_SECRET fail-closed, cookie flags, SSO, password hashing — **u2-foundation** (AC7.1.3 / NFR4).
- API authz for tasks/summaries/digests — feature Units + AccessControl.
