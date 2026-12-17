# Infrastructure Specification — u3-tasks

**Upstream:** `logical-components.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `functional-spec.md`, `components.md` (TaskManagement), C2, C7, C8, NFR5.  
**Stance:** TaskManagement is **embedded** in the Next.js monolith; this Unit adds **no** required new cloud services for the pilot. Maps performance-design (list/CRUD/C8 budgets), security-design (C7 before data / manager read-only), and scalability-design (shared Postgres + `userId` indexes) onto the Compose + Next.js host.

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Same Node.js / Next.js 15 process | Embedded; NFR5.5 |
| Task HTTP | In-process Route Handlers `/api/tasks` (+ `/{id}`, `/{id}/complete`) | C2; NFR3.1 |
| Tasks UI | App Router `/tasks` under U1 AppShell | S2/S3; NFR3.7 |
| Networking | Existing app HTTP ingress | No dedicated task LB |
| Data plane | Existing Compose PostgreSQL (port **5440** → 5432) | NFR2.1; Prisma `Task` |
| Environments | Single local/pilot | Team Deployment: manual/local |
| IaC | None required this release (no CDK/CFN for tasks) | AWS packaging out of scope (Q6 / NFR5) |
| Secrets | Host env / `.env` (never committed): `DATABASE_URL`, `SESSION_SECRET` (owned/enforced by U2) | U3 consumes session; no new task-specific secrets |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|---------------|-------|
| Next.js app process | Hosts TaskRoutes, TaskRepository/C8, OverdueProjector, TaskAuthorizeGate, TasksUI | `npm run dev` / `npm start` | Same as other Units |
| PostgreSQL 16 (Compose) | Task persistence; indexed `userId` queries | `docker-compose.yml`; Prisma Task model | Shared DB with U2 User FK |
| (none new in AWS) | — | — | No ElastiCache, SQS, or separate task service for pilot |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-----------------|
| Compose Postgres | Platform / app (existing) | u2–u7 | U3 owns Task schema/query helpers |
| Prisma client / pool | App shared lib | TaskRoutes + C8 callers | Singleton; `userId`-scoped queries |
| AuthorizePort | u2-foundation | u3 TaskAuthorizeGate | Import-only; call before cross-user read |
| Session cookie | u2-foundation | TaskRoutes / TasksUI | 401 without session |
| `/api/org/reportees` | u2-foundation | TasksUI picker | Never full user directory |
| Reminder banner API | u4-reminders | TasksUI host slot | Degrade empty if U4 down |
| Process stdout/stderr | Host OS | U7 StructuredLogger used by U3 | No task payload dumps at info |
