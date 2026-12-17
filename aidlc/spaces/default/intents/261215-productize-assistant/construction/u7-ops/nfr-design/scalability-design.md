# Scalability Design — u7-ops

**Upstream:** `scalability-requirements.md` (NFR5.1, NFR5.2, NFR2.1), NFR5, performance design.

## Approach

Pilot scale only: single Next.js process + Compose Postgres. Health polling at ~1 req/s continuous (bursts ~10) must reuse the shared pool.

| NFR ID | Design approach |
|--------|-----------------|
| NFR5.1 | No dedicated health replicas; same app process. Keep probe cheap so polling does not starve feature traffic. |
| NFR5.2 | Logs stay on process stdout/stderr JSON lines; no sidecar aggregator this release. |
| NFR2.1 | Singleton Prisma client module; health imports the shared client. |

## Scaling triggers (deferred)

Horizontal scale / connection-pool alerts are out of release; if pool exhaustion appears in pilot, tune pool size in Infrastructure Design / env — not a new health service.
