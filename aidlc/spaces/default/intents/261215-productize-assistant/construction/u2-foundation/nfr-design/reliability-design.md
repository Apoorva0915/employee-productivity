# Reliability Design — u2-foundation

**Upstream:** `reliability-requirements.md` (NFR4.11–NFR4.13, NFR1.6, NFR5.3), BR2.1, BR2.6, BR2.9.

## Failure modes

| Fault | Pattern | Outcome |
|-------|---------|---------|
| SESSION_SECRET missing | Fail closed at session create/read | No cookie; configuration/server error (NFR4.11) |
| SSO cancel / IdP error | Fail soft | No Session; return to login with clear outcome (NFR4.12) |
| Process restart mid-lockout | Durable state | User.lockout fields in Postgres (NFR4.13) |
| DB error on auth/org | Catch → problem details | HTTP 5xx; process stays up (NFR1.6) |
| Pilot single host down | Outside Unit | NFR5.3 — no multi-AZ SLA |

## Consistency

- Session cookie issued only after User row exists and secret is present.
- Org mutations: authorize admin then mutate; seeded rows share the same authorize path.
- Successful login clears lockout fields in the same write path as session create.
