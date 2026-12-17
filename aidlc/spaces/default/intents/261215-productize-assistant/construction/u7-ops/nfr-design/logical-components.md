# Logical Components — u7-ops

**Upstream:** functional-spec, NFR designs, OpsFoundation catalogue, C5, TECH-7.x.

## Component inventory

| Logical component | Responsibility | Failure domain | Blast radius | Shared resources |
|-------------------|----------------|----------------|--------------|------------------|
| HealthRoute | `GET /api/health` JSON per C5 | Probe/handler errors | Operators/LB only; not user UI | Prisma client |
| DbProbe | Connectivity check (`SELECT 1` + timeout) | DB / timeout | Health status only | Prisma pool |
| StructuredLogger | JSON log helper | Logging I/O | Log stream; must not crash callers | stdout/stderr |
| HealthReport view | `{ status, database }` mapping | Mapping logic | Response body | — |

## Isolation strategy

- **U7 ↔ U2:** Health does not import session/crypto; middleware exclude list for `/api/health`.
- **U7 ↔ features:** Logger is a pure convention dependency; no reverse imports from logger into domain.
- **Failure:** DB down degrades health only; feature routes may still fail independently and log via helper.

## Mapping to infrastructure (later)

| Logical | Physical (this release) |
|---------|-------------------------|
| HealthRoute | Next.js Route Handler under `src/app/api/health` |
| DbProbe | Inline in handler or tiny helper using `@/lib/db` |
| StructuredLogger | `src/lib/logger.ts` (existing brownfield) |
| Deploy | Same Next.js process + Compose Postgres (NFR5) |

```mermaid
flowchart LR
  LB["Operator / LB"] --> HealthRoute
  HealthRoute --> DbProbe
  DbProbe --> PG["PostgreSQL"]
  Feature["Feature Units"] --> StructuredLogger
  HealthRoute -.-> StructuredLogger
  StructuredLogger --> Out["stdout / stderr"]
```

*Text fallback:* Operators hit HealthRoute → DbProbe → Postgres. Feature Units (and optionally health) write via StructuredLogger to process streams.
