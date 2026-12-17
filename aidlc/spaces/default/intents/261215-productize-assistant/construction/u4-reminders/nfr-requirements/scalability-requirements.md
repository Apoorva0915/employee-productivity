# Scalability Requirements — u4-reminders

**Upstream:** `functional-spec.md`, `requirements.md` (NFR2, NFR5), C3, C8, C9.  
**Context:** Single-environment pilot; daily digest job; brownfield ReminderRun model.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR2.1 | Reminder audit shall persist on the shared PostgreSQL instance via Prisma. | Existing `ReminderRun` model / migrations on Compose Postgres; no separate reminder database. | Schema + repository review. | NFR2, FR1 |
| NFR2.2 | In-app and digest paths shall not full-scan Task outside C8 filters. | All Task reads via C8 helpers scoped by `userId` / pending filters; ReminderRun queries by user + day for idempotency. | Code review. | NFR2, C8, BR4.10 |
| NFR5.1 | In-app reminder API shall support pilot concurrent use on one app process. | Sustain **≥ 5 concurrent** `GET /api/reminders` against one Next.js process + Compose Postgres without exhausting the shared pool beyond normal Prisma limits. | Local concurrent curl / Vitest. | NFR5, US3.1 |
| NFR5.2 | Pilot digest volume shall not require queue fan-out this release. | Design for **≤ ~50** users with pending digests per daily run and **≤ ~500** pending titles per user without sharding or a message bus (NFR5; contract Q4 library). | Capacity note; mock-sender loop test. | NFR5, C9 |

## Growth notes

Horizontal digest workers and CDN caching are deferred (NFR5). Idempotent skip by UTC day (BR4.10) limits double-send under retries without a distributed lock service.
