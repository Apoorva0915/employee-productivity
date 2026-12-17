# Infrastructure Specification — u7-ops

**Upstream:** `logical-components.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `functional-spec.md`, `components.md` (OpsFoundation), C5, NFR5.  
**Stance:** OpsFoundation is **embedded** in the Next.js monolith; this Unit adds **no** new cloud services. Pilot uses Docker Compose Postgres + local app process. Maps performance-design (bounded probe), security-design (public health / env secrets), and scalability-design (single-process polling + shared pool) onto the Compose + Next.js host.

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Same Node.js / Next.js 15 process | Embedded Unit; NFR5.5 |
| Health endpoint | In-process Route Handler `GET /api/health` | C5; TECH NFR3.1 |
| Networking | Existing app HTTP ingress; LB/operators call health on app port | No dedicated ops LB |
| Data plane | Existing Compose PostgreSQL (port **5440** → 5432) | NFR2; probe via Prisma/`DATABASE_URL` |
| Environments | Single local/pilot | Team Deployment: manual/local |
| IaC | None for U7 this release (no CDK/CFN) | AWS packaging out of scope (Q6 / NFR5) |
| Secrets | Env files / host env (`DATABASE_URL`); no Secrets Manager yet | NFR4; SESSION_SECRET owned by U2 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|---------------|-------|
| Next.js app process | Hosts HealthRoute + StructuredLogger | `npm run dev` / `npm start` | Same as feature Units |
| PostgreSQL 16 (Compose) | Connectivity probe target | `docker-compose.yml`; DB `productivity_assistant` | Shared with app; not U7-owned schema |
| (none new) | — | — | No CloudWatch, ALB, ECS, or Redis for U7 |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-----------------|
| Compose Postgres | Platform / app (existing) | u2–u7 (data + health probe) | U7 read-only probe (`SELECT 1`) |
| Prisma client / pool | App shared lib | HealthRoute + feature APIs | Singleton client; no per-request clients |
| Process stdout/stderr | Host OS | StructuredLogger consumers | JSON lines; no aggregator this release |
| `/api/health` public path | u7-ops | Operators / future LB | Must remain outside session middleware (U2) |
