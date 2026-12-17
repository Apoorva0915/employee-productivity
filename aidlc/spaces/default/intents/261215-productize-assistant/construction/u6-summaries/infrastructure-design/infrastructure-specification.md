# Infrastructure Specification — u6-summaries

**Upstream:** `logical-components.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `functional-spec.md`, `components.md` (WorkSummary), C4, C7, C8, NFR5.  
**Stance:** WorkSummary is **embedded** in the Next.js monolith; this Unit adds **no** required new cloud services for the pilot beyond consuming existing Bedrock env credentials. Maps performance-design (counts vs Bedrock budgets), security-design (C7 before C8; subjectUserId), and scalability-design (no summary DB) onto Compose + Next.js + env Bedrock.

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Same Node.js / Next.js 15 process | Embedded; NFR5.5 |
| Summary HTTP | In-process Route Handlers `GET /api/summaries/daily\|weekly` (C4) | NFR3.1 |
| Cutover | Replace open `userId` with `subjectUserId`; same session + C7 on every path | NFR4.1–NFR4.4; review finding |
| Networking | Existing app HTTP ingress | No dedicated summary LB |
| Data plane | Existing Compose PostgreSQL via C8 only | NFR2.1; no summary tables |
| Bedrock | Env-configured region/model/credentials (`BEDROCK_*` / `AWS_*`) | BR6.7 / NFR4.6; no new IaC this release |
| Environments | Single local/pilot | Team Deployment: manual/local |
| IaC | None required this release | AWS packaging out of scope (NFR5); Bedrock account assumed available for narrative proof |
| Secrets | Host env / `.env` (never committed): `DATABASE_URL`, `SESSION_SECRET` (U2), `BEDROCK_REGION`, `BEDROCK_MODEL_ID`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | NFR4.6 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|---------------|-------|
| Next.js app process | Hosts SummaryRoutes, Aggregator, NarrativePort, SummariesUI | `npm run dev` / `npm start` | Same as other Units |
| PostgreSQL 16 (Compose) | Task data via U3 C8 | `docker-compose.yml` | U6 does not own schema |
| Amazon Bedrock (optional live) | Narrative generation | Env region/model; mock in Vitest | Fail → counts + bedrockError (AC4.1.3) |
| (none new in AWS IaC) | — | — | No CDK/CFN for summaries this release |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-----------------|
| Compose Postgres | Platform / app (existing) | u2–u7 | U6 reads Task only via C8 |
| Prisma client / pool | App shared lib | C8 (U3); U6 does not open Task directly | Singleton |
| AuthorizePort | u2-foundation | SummaryAuthorizeGate | Import-only before C8 |
| Session cookie | u2-foundation | SummaryRoutes / SummariesUI | 401 without session |
| C8 task helpers | u3-tasks | SummaryAggregator | No Task Prisma in U6 |
| Bedrock env | Host / ops | NarrativePort | Credentials never in source |
| Process stdout/stderr | Host OS | U7 StructuredLogger | Counts/error flags; no title spam |
| AppShell | u1-app-shell | SummariesUI | S4 pages under shell |
