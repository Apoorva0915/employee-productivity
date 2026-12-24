# Infrastructure Specification — u1-access-personas

**Upstream:** `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `logical-components.md`, `components.md`, `functional-spec.md`, `contract-summary.md`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | Existing local Next.js application | Access stays in the same process as the Employee Productivity Assistant. [Q1] |
| Networking topology | Local development server on localhost | No new ingress, VPC, or load balancer. |
| Storage strategy | Existing local PostgreSQL 16 | Prisma migrations add the access tables. |
| Environments | Local only | Delivery remains manual and local. |
| IaC approach | Existing Docker Compose for PostgreSQL and Prisma migrations for schema | No new cloud infrastructure. |
| Resource sizing | Existing local machine | About 50 projects and about 100 users. |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| PostgreSQL | database | Docker Compose `pgvector/pgvector:pg16`. The existing all-interface binding `5440:5432` is kept. | Stores ForecasterPersona, ProjectOwnership, AuditEntry, and ForecasterDemoSeed. The access migration creates the ForecasterPersona key on userId, the ProjectOwnership key on projectId and index on ownerUserId, and the AuditEntry indexes on `at` and on `projectId` with `at`. That same migration installs, as raw SQL, the row-level UPDATE and DELETE refusal and the statement-level TRUNCATE refusal on AuditEntry. `npm run db:migrate` is the only way those objects are applied. `npm run db:push` is not used for the access schema. |
| Next.js | compute | `npm run dev`, or `npm run build` and `npm start` | Serves access routes and screens. |
| Environment variables | secrets | Existing SESSION_SECRET and DATABASE_URL. FORECASTER_DEMO_PASSWORD is local only. [Q2] | FORECASTER_DEMO_PASSWORD is listed in `.env.example` without a value. |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Next.js application | existing application | u1-access-personas through u5-matcher-advisor | Same-origin routes and the existing session |
| PostgreSQL | existing application | u1-access-personas through u5-matcher-advisor | Prisma. Access owns persona, ownership, audit, and demo-seed marker tables. |
| Contribution registry | u1-access-personas | u2-projects-baseline, u3-monthly-forecast, u4-tracker-report, u5-matcher-advisor | In-process registry on `globalThis`, filled by `src/lib/forecaster/register-contributions.ts`. Each existing signed-in page that loads the access context also calls that registration module before it uses the access module. |
