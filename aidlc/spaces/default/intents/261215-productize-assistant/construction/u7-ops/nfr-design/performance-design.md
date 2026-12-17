# Performance Design — u7-ops

**Upstream:** `performance-requirements.md` (NFR1.1–NFR1.4), `tech-stack-decisions.md`, `functional-spec.md`, C5.

## Strategy

Keep the health path **minimal and bounded**: one lightweight DB probe, fixed response shape, no feature work on the hot path.

| NFR ID | Design approach |
|--------|-----------------|
| NFR1.1 | Implement `GET /api/health` as a thin Route Handler; avoid middleware chains that load session/auth for this path (or explicitly exclude `/api/health`). Target p95 ≤ 500 ms with healthy Compose Postgres. |
| NFR1.2 | Wrap the probe in a **≤ 2 s** timeout (AbortSignal / Promise.race / Prisma interactive timeout). On timeout or throw → `database: false`, `status: degraded`, HTTP **200**. |
| NFR1.3 | Logging helper is sync JSON.stringify + console; no network, no disk file rotation in-process. |
| NFR1.4 | Probe = single `SELECT 1` (or equivalent) via shared Prisma client; never migrate, never list tables. |

## Caching

| Layer | Use in U7 |
|-------|-----------|
| Health response cache | **None** — operators need fresh DB flag. |
| Connection pool | Shared Prisma pool (NFR2.1); do not create per-request clients. |

## Budgets

- Health p95 ≤ 500 ms when DB up (NFR1.1).
- Probe wall clock ≤ 2 s (NFR1.2).
