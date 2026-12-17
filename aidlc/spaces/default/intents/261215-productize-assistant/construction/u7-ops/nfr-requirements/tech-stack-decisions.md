# Tech Stack Decisions — u7-ops

**Upstream:** `technology-stack.md` (codekb), `requirements.md` (NFR1, NFR3, NFR5), C5, functional-spec, team Code Style.

| ID | Decision | Choice | Rationale | Alternatives rejected |
|----|----------|--------|-----------|------------------------|
| NFR3.1 | Health API surface | Next.js App Router Route Handler `GET /api/health` | Matches brownfield REST JSON handlers and C5 path. | Separate Express/Fastify sidecar — splits pilot deploy. |
| NFR3.2 | DB connectivity probe | Existing Prisma client (`$queryRaw` / equivalent lightweight query) | Same pool as app; NFR2 Postgres; already in POC. | Raw `pg` Client per request — duplicates config/pool. |
| NFR3.3 | Logging | Small shared TypeScript helper emitting JSON to stdout/stderr | AC7.1.2; zero new deps; pilot-friendly. | Winston/Pino — fine later; unnecessary for pilot NFR5. |
| NFR3.4 | Runtime | Node.js + Next.js 15 + TypeScript strict (existing) | NFR3 / brownfield. | New language runtime for ops only. |
| NFR3.5 | Tests | Vitest API tests for health ok/degraded; logger unit tests for JSON shape | Team Testing Posture; existing `api.test.ts` patterns. | E2E-only — slower for S Unit. |
| NFR5.5 | Delivery | Embedded in the same Next.js process (not a separate worker) | unit-of-work: Embedded; NFR5 Compose + app process. | Standalone health microservice. |

## Stack boundary

U7 may depend on: Next.js route handlers, Prisma client (probe only), shared logger module, Vitest.  
U7 must not own: iron-session / SESSION_SECRET policy (U2), Bedrock, email transport, task schema migrations beyond using the shared DB for connectivity.
