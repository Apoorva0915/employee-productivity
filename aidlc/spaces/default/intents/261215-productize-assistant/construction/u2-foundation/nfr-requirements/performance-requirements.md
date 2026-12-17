# Performance Requirements — u2-foundation

**Upstream:** `functional-spec.md` (WF1–WF7), `requirements.md` (NFR1, NFR5), C1, C7.  
**Unit kind:** service — auth/org HTTP + authorize module.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.1 | Local register/login handlers shall respond quickly on the pilot host. | p95 **≤ 800 ms** for successful register/login excluding IdP round-trips (includes hash + session cookie + one DB write/read). | Timed Vitest / curl against running app + Compose Postgres. | NFR1, FR5.1 |
| NFR1.2 | `authorize` shall be cheap enough for every user-scoped feature call. | p95 **≤ 20 ms** for self allow; p95 **≤ 50 ms** for manager-reportee lookup on pilot data volumes. | Unit/integration timing with mocked or local Prisma. | NFR1, C7, FR4 |
| NFR1.3 | Org list/assign/remove shall remain interactive for pilot admin. | p95 **≤ 500 ms** for GET/POST/DELETE `/api/org/relationships` on pilot-scale rows. | API tests / local timing. | NFR1, US6.1 |
| NFR1.4 | SSO start/callback latency budgets exclude external IdP time. | App-side callback work (User resolve/link + Session) p95 **≤ 800 ms** after IdP returns; IdP RTT out of budget. | Instrument app handler only. | NFR1, FR5.2 |
| NFR1.5 | Lockout evaluation shall not scan unbounded history. | O(1) fields (`failedLoginCount`, `windowStartedAt`, `lockedUntil`) — no per-attempt table scan on login. | Code review / BR2.6. | NFR1, AC1.2.2 |

## Out of scope

- Feature task list p95 — **u3-tasks**
- Health probe budget — **u7-ops**
- CDN / edge caching — not in this release (NFR5)
