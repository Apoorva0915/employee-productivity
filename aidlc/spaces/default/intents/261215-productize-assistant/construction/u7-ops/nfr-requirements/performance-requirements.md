# Performance Requirements — u7-ops

**Upstream:** `functional-spec.md` (WF1–WF3), `rules.md` (BR7.1–BR7.2), `requirements.md` (NFR1, NFR5), `contract-summary.md` (C5), `technology-stack.md`.  
**Unit kind:** service — health probe + logging helper.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.1 | Health endpoint shall respond quickly enough for load-balancer / operator polling. | p95 latency **≤ 500 ms** for `GET /api/health` when PostgreSQL is reachable on the pilot host (Compose Postgres on port 5440). | Timed local requests (e.g. repeated curl / Vitest timer) against running app + healthy DB. | NFR1, C5 |
| NFR1.2 | Database connectivity probe shall be bounded so a hung DB does not block the request indefinitely. | Probe attempt **≤ 2 s** wall time; on timeout/failure return `degraded` / `database: false` without hanging the handler. | Fault injection (stop Postgres) + timeout observation. | NFR1, BR7.2 |
| NFR1.3 | Structured log helper shall not add material latency to happy-path request handling. | Helper synchronous stringify + write; no network I/O in the helper itself; overhead negligible vs route work (**< 5 ms** typical). | Unit test / micro-benchmark optional; code review of helper. | NFR1, AC7.1.2 |
| NFR1.4 | Health handler shall not perform expensive work beyond a single connectivity probe. | No full schema migrations, no table scans, no Bedrock/email calls on the health path. | Static review of health route. | NFR1, U7 boundaries |

## Out of scope for this Unit

- Feature API p95 budgets (tasks, summaries, digests) — owning feature Units.
- CDN / edge caching — not in this release (NFR5).
