# Performance Design — u2-foundation

**Upstream:** `performance-requirements.md` (NFR1.1–NFR1.5), `tech-stack-decisions.md`, C1, C7.

## Strategy

Keep auth hot paths to **one hash + one/two DB ops + cookie write**; keep `authorize` to indexed lookups.

| NFR ID | Design approach |
|--------|-----------------|
| NFR1.1 | Thin Route Handlers for register/login; hash cost tuned for pilot (not extreme argon params); p95 ≤ 800 ms excluding IdP. |
| NFR1.2 | `authorize` loads actor role + optional ManagerReportee existence check; no full user list; p95 ≤ 20 ms self / ≤ 50 ms manager. |
| NFR1.3 | Org CRUD: single Prisma create/delete/findMany with admin gate first; p95 ≤ 500 ms. |
| NFR1.4 | SSO callback: after IdP returns, one User upsert/link + Session; app budget ≤ 800 ms. |
| NFR1.5 | Lockout uses User columns only — no append-only failure log table on the login path. |

## Caching

| Layer | Use |
|-------|-----|
| Session | Cookie carries userId/email/role; no Redis this release. |
| authorize | No cross-request cache required at pilot scale; optional short request-scoped memoization only. |
| Password hash | Never cache plaintext; hash verification is per login. |

## Budgets

- Register/login p95 ≤ 800 ms (NFR1.1).
- authorize self ≤ 20 ms / manager ≤ 50 ms (NFR1.2).
- Org admin ops ≤ 500 ms (NFR1.3).
