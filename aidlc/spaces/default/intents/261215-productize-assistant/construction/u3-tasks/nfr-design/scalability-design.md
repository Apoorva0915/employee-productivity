# Scalability Design — u3-tasks

**Upstream:** `scalability-requirements.md` (NFR2.1–NFR2.2, NFR5.1–NFR5.2), NFR5 delivery posture.

## Strategy

Stay on **shared Compose Postgres + one Next.js process**. Scale with indexed `userId` queries and derived overdue, not sharding.

| NFR ID | Design approach |
|--------|-----------------|
| NFR2.1 | Prisma `Task` on the existing PostgreSQL; additive migrations only if indexes/columns needed. |
| NFR2.2 | All list/C8 paths `where: { userId }` (+ status/dueDate); ensure `userId` (and compound if present) indexed. |
| NFR5.1 | Shared Prisma pool with auth/org; design for ≥ 5 concurrent task list/create. |
| NFR5.2 | Pilot capacity ~10k tasks / ~500 per user without read replicas. |

## Growth trigger (future)

If list p95 breaks NFR1.1 at larger volumes: add pagination (C2 extension) and optional covering indexes; keep overdue derived. CDN caching of task lists is out of release (NFR5).
