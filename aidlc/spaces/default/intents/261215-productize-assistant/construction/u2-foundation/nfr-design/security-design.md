# Security Design — u2-foundation

**Upstream:** `security-requirements.md` (NFR4.1–NFR4.13), `functional-spec.md`, BR2.1–BR2.15, C1, C7.

## Defense in depth

| Layer | U2 control |
|-------|------------|
| Secrets | SESSION_SECRET and OIDC client secret from env only; fail closed if SESSION_SECRET missing (NFR4.1 / BR2.1). |
| Credentials at rest | Password hash only; never return hash on APIs (NFR4.2). |
| Credential stuffing | BR2.6 window lockout; 429 while locked (NFR4.4). |
| Session | Signed HttpOnly cookie; Secure in production; SameSite for app origin (NFR4.5). |
| Federation | OIDC auth-code via env issuer/client/redirect; same-email link (NFR4.6 / BR2.8). |
| Authorization | Shared `authorize` module (C7) for read/mutate/admin; org mutations require `admin` (NFR4.7–NFR4.8). |
| Disclosure | Generic register/login failures; no user-directory dumps (NFR4.9). |
| Logs | No secrets in U7 logger meta (NFR4.10). |

## Session middleware

- Apply session/auth checks to user-scoped APIs and pages.
- **Exclude** `/api/health` from session enforcement (U7 NFR4.2 / BR7.3).
- Auth routes that establish sessions still require SESSION_SECRET present before cookie write.

## Authorize mapping

| action | Allow when |
|--------|------------|
| read / mutate | actor === target (BR2.10); mutate of others denied for managers |
| read | manager→reportee link exists (BR2.11) |
| admin | actor.role === pilot_admin (BR2.13); used by org HTTP handlers |

## Threat → control map

| Threat | Control |
|--------|---------|
| Insecure default secret | NFR4.1 / NFR4.11 fail-closed |
| Password leak | NFR4.2 hashing |
| Brute force | NFR4.4 / NFR4.13 durable lockout |
| XSS session theft | NFR4.5 HttpOnly |
| IdP secret in repo | NFR4.6 env |
| Open userId | NFR4.7 C7 |
| Rogue org edits | NFR4.8 admin |
| Secret in logs | NFR4.10 |
