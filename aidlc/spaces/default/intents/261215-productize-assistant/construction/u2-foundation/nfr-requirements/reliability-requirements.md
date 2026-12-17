# Reliability Requirements — u2-foundation

**Upstream:** `functional-spec.md` (WF1–WF7), `rules.md`, `requirements.md` (NFR4, NFR5), C1, C7.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR4.11 | Auth flows shall fail closed on missing SESSION_SECRET rather than degrade to insecure sessions. | No session cookie issued; clear configuration/server error (BR2.1). | Unit/API test with secret unset. | NFR4, AC7.1.3 |
| NFR4.12 | Failed or cancelled SSO shall leave the user unsigned-in. | No Session; clear error or login options (BR2.9). | Callback error-path test. | FR5.2, AC1.3.3 |
| NFR4.13 | Lockout shall be durable across process restarts. | `failedLoginCount`, `windowStartedAt`, `lockedUntil` persisted on User. | Restart app mid-lockout; assert still locked. | AC1.2.2 |
| NFR1.6 | DB errors on auth/org paths shall return problem details, not crash the process. | Caught Prisma/DB errors → 5xx problem JSON; process continues. | Fault injection / mock. | NFR1, Construction Error Handling |
| NFR5.3 | Pilot availability posture. | No multi-AZ auth SLA this release; single Compose + app process (NFR5). | Affirmed practices. | NFR5 |

## Fault tolerance summary

| Fault | Expected behaviour |
|-------|-------------------|
| SESSION_SECRET missing | Fail closed; no sessions |
| IdP down / SSO cancel | Unsigned-in; local login still available |
| DB down during login | 5xx problem; no partial session |
| Process restart during lockout | Lockout fields survive in Postgres |
