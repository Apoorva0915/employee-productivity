# Scalability Requirements — u3-tasks

**Upstream:** `functional-spec.md`, `requirements.md` (NFR2, NFR5), C2, C8.  
**Context:** Single-environment pilot; small concurrent user set; brownfield Task model.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR2.1 | Task persistence shall use the shared PostgreSQL instance via Prisma. | Existing `Task` model / migrations on Compose Postgres; no separate task database. | Schema + repository review. | NFR2, FR1 |
| NFR2.2 | List and C8 queries shall filter by `userId` with indexed access. | Prefer `where: { userId }` (and status/dueDate as needed); no full-table Task scans for list/overdue helpers. | Schema indexes + code review. | NFR2, C8, BR3.2 |
| NFR5.1 | Task APIs shall support pilot concurrent use on one app process. | Sustain **≥ 5 concurrent** task list/create calls against one Next.js process + Compose Postgres without exhausting the shared pool beyond normal Prisma limits. | Local concurrent curl / Vitest. | NFR5, US2.1 |
| NFR5.2 | Pilot task volume shall not require sharding or read replicas. | Design for **≤ ~10k** tasks total / **≤ ~500** per user without special scale-out this release. | Capacity note; optional explain. | NFR5, NFR2 |

## Growth notes

Horizontal task stores and CDN caching are deferred (NFR5). Overdue remains a derived projection (BR3.2), avoiding a second status domain that would need backfills at scale.
