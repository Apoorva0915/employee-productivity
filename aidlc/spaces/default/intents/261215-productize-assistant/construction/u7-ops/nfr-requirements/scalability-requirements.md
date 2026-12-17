# Scalability Requirements — u7-ops

**Upstream:** `functional-spec.md`, `requirements.md` (NFR1, NFR5), C5.  
**Context:** Single-environment pilot; no multi-region or auto-scale mandate this release.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR5.1 | Health shall support operator / LB polling at pilot scale without dedicated scale-out. | Sustain **≥ 1 req/s** continuous polling (and short bursts to **~10 req/s**) on a single app process + Compose Postgres without exhausting connections beyond the app pool. | Local soak / repeated requests during pilot demo. | NFR1, NFR5 |
| NFR5.2 | Logging helper shall remain process-local (stdout/stderr); no requirement for a clustered log aggregator this release. | One JSON line per entry to process streams; horizontal log shipping deferred. | Design / NFR5 delivery posture. | NFR1, NFR5 |
| NFR2.1 | Health probe shall not open unbounded new DB connections per request beyond the shared pool. | Use shared Prisma client / pool; no per-request `new PrismaClient()` without dispose. | Code review. | NFR2, NFR1 |

## Growth notes

Pilot user counts are small (team demo). If concurrent health + feature load saturates the DB pool, tune pool size in infra/NFR Design — not a multi-instance health farm in this Unit.
