# Performance Design — u3-tasks

**Upstream:** `performance-requirements.md` (NFR1.1–NFR1.5), `tech-stack-decisions.md`, C2, C7, C8.  
**Note:** U3’s **NFR1.x** IDs mean task-surface operability (list/CRUD/C8 latency), not the U7 health endpoint.

## Strategy

Keep each task handler to **session + authorize + one Prisma op + in-process overdue projection**. Avoid N+1 and second round-trips for overdue.

| NFR ID | Design approach |
|--------|-----------------|
| NFR1.1 | Thin `GET /api/tasks` handler: authorize self, `listTasksByUser`, map `overdue` in memory; p95 ≤ 500 ms. |
| NFR1.2 | Cross-user list: C7 manager read then same list path; budget ≤ 600 ms for authorize + list. |
| NFR1.3 | Create/patch/complete/delete: authorize mutate (self), single Prisma write; p95 ≤ 500 ms each. |
| NFR1.4 | Overdue via `startOfTodayUtc()` comparison on pending rows; no overdue column or status rewrite job. |
| NFR1.5 | C8 helpers reuse repository filters (`userId`, pending + dueDate < today UTC); p95 ≤ 400 ms in-process. |

## Caching

| Layer | Use |
|-------|-----|
| List | No Redis/CDN this release (NFR5); Prisma query per request is enough at pilot volume. |
| Overdue | Pure function on list results; never cached as authoritative status. |
| authorize | Rely on U2; optional request-scoped memo only if the same subject is checked twice in one handler. |

## Budgets

- Self list p95 ≤ 500 ms (NFR1.1).
- Manager reportee list p95 ≤ 600 ms (NFR1.2).
- Mutating CRUD p95 ≤ 500 ms (NFR1.3).
- C8 helpers p95 ≤ 400 ms (NFR1.5).
