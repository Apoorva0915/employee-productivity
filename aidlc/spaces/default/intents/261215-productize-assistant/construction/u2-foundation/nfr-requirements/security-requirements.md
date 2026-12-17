# Security Requirements — u2-foundation

**Upstream:** `functional-spec.md`, `rules.md` (BR2.1–BR2.15), `requirements.md` (NFR4, FR4, FR5), C1, C7.  
**Unit kind:** service — IdentityAuth, AccessControl, OrgHierarchy, auth/admin screens.

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR4.1 | SESSION_SECRET shall be required; auth fails closed without it. | Missing/blank secret → refuse session create/read; no hardcoded or insecure default (BR2.1 / AC7.1.3). | NFR4, AC7.1.3, FR5.1 |
| NFR4.2 | Local passwords shall be stored only as irreversible hashes. | Never persist plaintext; never return passwordHash on APIs or logs. | NFR4, FR5.1 |
| NFR4.3 | Local register shall enforce minimum password length 8. | Reject passwords shorter than 8; no User created (BR2.2). | FR5.1, AC1.1.2 |
| NFR4.4 | Local login shall lock after 5 failures inside a 15-minute window. | BR2.6 window algorithm; HTTP 429 while locked (C1). | FR5.1, AC1.2.2 |
| NFR4.5 | Session cookies shall be HttpOnly and Secure in production; SameSite appropriate for the app origin. | Cookie flags set on session establish; no secret in client-readable storage. | NFR4, FR5.1 |
| NFR4.6 | SSO shall use configured OIDC (issuer, client id/secret, redirect) from environment — no hardcoded IdP secrets. | Env-only credentials; same-email link per BR2.8. | NFR3, NFR4, FR5.2–FR5.3 |
| NFR4.7 | Every user-scoped feature API shall authorize via C7 before serving another user’s data. | `authorize({ actorUserId, targetUserId, action })`; no open `userId` override (BR2.10–BR2.12). | NFR4, FR4 |
| NFR4.8 | Org list/assign/remove shall require C7 `action: "admin"` (pilot_admin). | Single enforcement path (BR2.13); seeded links same rules. | NFR4, US6.1, C7 |
| NFR4.9 | Auth and org HTTP errors shall not leak other users’ PII beyond generic failures. | Duplicate-email register and failed login remain generic (BR2.4); problem details without user directory dumps. | NFR4, AC1.1.3 |
| NFR4.10 | Secrets (SESSION_SECRET, OIDC client secret, password hashes) shall never appear in structured logs. | Call U7 logger without secret fields; redact boundary errors if needed. | NFR4, NFR1 |

## Threat considerations

| Threat | Mitigation |
|--------|------------|
| Insecure session default | NFR4.1 fail-closed |
| Credential stuffing | NFR4.4 lockout window |
| Session theft via XSS | NFR4.5 HttpOnly |
| Privilege escalation via userId query | NFR4.7 C7 |
| Unauthorized org chart edits | NFR4.8 admin authorize |
| Secret exfiltration in logs | NFR4.10 |

## Not owned by U2

- Health probe / structured log helper implementation — **u7-ops**
- Task/summary/digest HTTP handlers — feature Units (must call C7)
- Digest job privilege — **u5-digest-worker**
