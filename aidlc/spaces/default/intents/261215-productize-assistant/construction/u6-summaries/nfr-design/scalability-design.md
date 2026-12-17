# Scalability Design — u6-summaries

**Upstream:** `scalability-requirements.md` (NFR2.1–NFR2.2, NFR5.1–NFR5.2), NFR5 delivery posture.

## Strategy

Stay on **shared Compose Postgres + one Next.js process**. Summaries are read projections via C8 — no summary store or CDN.

| NFR ID | Design approach |
|--------|-----------------|
| NFR2.1 | No new summary tables; Task data via C8 on existing Postgres. |
| NFR2.2 | All Task reads through C8 user-scoped helpers. |
| NFR5.1 | Shared Prisma pool; design for ≥ 5 concurrent summary GETs (Bedrock mocked). |
| NFR5.2 | Pilot ≤ ~500 tasks/user; no Redis narrative cache this release. |

## Growth trigger (future)

If counts-path p95 breaks NFR1.1: add covering indexes via U3/C8 or short TTL cache for aggregates. Bedrock fan-out / async narrative deferred beyond pilot.
