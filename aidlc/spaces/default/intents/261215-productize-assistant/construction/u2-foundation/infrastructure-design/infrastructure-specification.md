# Infrastructure Specification — u2-foundation

**Upstream:** `logical-components.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `functional-spec.md`, `components.md` (IdentityAuth / AccessControl / OrgHierarchy), C1, C7, NFR5.  
**Stance:** Security spine is **embedded** in the Next.js monolith; this Unit adds **no** required new cloud services for the pilot. OIDC IdP may be external (Cognito Hosted UI or enterprise OIDC) configured via env only. Maps performance-design (auth/authorize budgets), security-design (fail-closed secret / C7), and scalability-design (shared Postgres + indexed relationships) onto the Compose + Next.js host.

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Same Node.js / Next.js 15 process | Embedded; NFR5.5 |
| Auth/org HTTP | In-process Route Handlers `/api/auth/*`, `/api/org/*` | C1; TECH NFR3.1 |
| Auth/admin UI | App Router pages `/login`, `/register`, `/admin` | Compose into U1 shells |
| Networking | Existing app HTTP ingress | No dedicated auth LB |
| Data plane | Existing Compose PostgreSQL (port **5440** → 5432) | NFR2; User + ManagerReportee |
| Environments | Single local/pilot | Team Deployment: manual/local |
| IaC | None required this release (no CDK/CFN for auth) | AWS packaging out of scope (Q6 / NFR5) |
| Secrets | Host env / `.env` (never committed): `SESSION_SECRET`, `DATABASE_URL`, OIDC client secret, issuer, client id, redirect URI | NFR4.1 / NFR4.6; fail-closed if SESSION_SECRET missing |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|---------------|-------|
| Next.js app process | Hosts AuthRoutes, OrgRoutes, SessionGate, AuthorizePort, AuthAdminUI | `npm run dev` / `npm start` | Same as other Units |
| PostgreSQL 16 (Compose) | User + ManagerReportee persistence; lockout fields | `docker-compose.yml`; Prisma migrations additive | Shared DB |
| External OIDC IdP (optional) | SSO | Env: issuer, client id/secret, redirect | Not provisioned by this Unit’s IaC |
| (none new in AWS) | — | — | No Cognito User Pool IaC, Redis, or Secrets Manager required for pilot |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-----------------|
| Compose Postgres | Platform / app (existing) | u2–u7 | U2 owns User/ManagerReportee schema changes |
| Prisma client / pool | App shared lib | Auth/org + features | Singleton; indexed ManagerReportee lookups |
| SESSION_SECRET | u2-foundation (config) | SessionGate | Required; no insecure default |
| AuthorizePort module | u2-foundation | u3, u4, u6 | Import-only; no open userId |
| `/api/health` public path | u7-ops | Operators | Session middleware **excludes** this path |
| Process stdout/stderr | Host OS | U7 StructuredLogger used by U2 | No secrets in log meta |
