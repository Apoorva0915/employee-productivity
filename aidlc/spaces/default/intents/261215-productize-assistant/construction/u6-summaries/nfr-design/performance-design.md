# Performance Design — u6-summaries

**Upstream:** `performance-requirements.md` (NFR1.1–NFR1.4), `tech-stack-decisions.md`, C4, C7, C8.  
**Note:** U6’s **NFR1.x** IDs mean summary-surface operability, not the U7 `/health` endpoint.

## Strategy

Split **counts path** (authorize + C8 aggregate) from **Bedrock narrative** so the UI can stay interactive when the model is slow or down.

| NFR ID | Design approach |
|--------|-----------------|
| NFR1.1 | Thin daily GET: session + authorize self + C8 list + window aggregate; Bedrock mocked/skipped for budget; p95 ≤ 700 ms. |
| NFR1.2 | Cross-user: C7 then same aggregate; p95 ≤ 800 ms (Bedrock mocked). |
| NFR1.3 | Bedrock call after counts; wall ≤ 8 s when reachable; on timeout/fail return counts immediately with `bedrockError: true` (still within NFR1.1/1.2 for the counts portion). |
| NFR1.4 | Aggregate only via C8; overdue = start-of-today UTC (same as U3); no Prisma Task in U6. |

## Aggregation semantics (FD clarification)

| Count | Rule |
|-------|------|
| `completedCount` | Tasks with `status=completed` and `completedAt` inside the period window (daily UTC day or weekly UTC week from `ref`). |
| `pendingCount` | All `status=pending` for subject (window-independent — current backlog). |
| `overdueCount` | Pending with dueDate before start-of-today UTC (C8 / U3 rule). |

Optional UI lists (completed/pending rows) may accompany counts for S4 but are not required by C4; when present they must survive Bedrock failure (AC4.1.3).

## Caching

| Layer | Use |
|-------|-----|
| Counts | No Redis this release (NFR5); C8 per request at pilot volume. |
| Bedrock narrative | No durable cache this release; injectable client for tests. |
| authorize | Rely on U2; no cross-request authz cache. |

## Budgets

- Self counts-path p95 ≤ 700 ms (NFR1.1).
- Manager counts-path p95 ≤ 800 ms (NFR1.2).
- Bedrock-inclusive p95 ≤ 8 s or degrade (NFR1.3).
