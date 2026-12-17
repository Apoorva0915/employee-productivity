# Scalability Requirements — u6-summaries

**Upstream:** `functional-spec.md`, `requirements.md` (NFR2, NFR5), C4, C8.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR2.1 | Summary aggregation shall not introduce a separate summary database. | No new summary tables; Task via C8 on shared Postgres. | Schema / code review. | NFR2, entities.md |
| NFR2.2 | Aggregation shall stay user-scoped via C8. | No full-table Task scans in U6. | Code review. | NFR2, C8 |
| NFR5.1 | Summary APIs shall support pilot concurrent use on one app process. | ≥ 5 concurrent summary GETs (Bedrock mocked) without exhausting Prisma pool. | Local concurrent curl / Vitest. | NFR5 |
| NFR5.2 | Pilot volumes shall not require summary cache/CDN this release. | Design for ≤ ~500 tasks/user; no Redis summary cache (NFR5). | Capacity note. | NFR5 |

## Growth notes

Caching Bedrock narratives and horizontal Bedrock clients deferred beyond pilot.
