# Infrastructure Specification — u1-app-shell

**Upstream:** `logical-components.md`, `performance-design.md`, `security-design.md`, `functional-spec.md`, `components.md` (WebApp), C10, NFR5.1.  
**Stance:** Shell is embedded in the existing Next.js monolith; this Unit adds **no** new cloud services.

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Same Node.js / Next.js 15 process as the application | U1 embedded; NFR5.1; no separate shell runtime |
| Networking | App HTTP ingress already used by WebApp; no shell-specific VPC/LB | Chrome is static/SSR UI assets in-app |
| Storage | None for shell (tokens/CSS in repo) | No domain data in U1 |
| Environments | Single local/pilot env (Docker Compose Postgres for app, not shell) | Team Deployment: manual/local; no staging/prod split this release |
| IaC | None for shell; no CDK/CFN constructs in U1 | Full AWS packaging out of scope (requirements) |
| Resource sizing | N/A beyond host machine running `npm run dev` / `npm start` | Pilot |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|---------------|-------|
| Next.js app process | Host for AppShell / AuthShell / CSS | Existing package scripts | Shell ships as source in app repo |
| (none new) | — | — | No CDN, Redis, queue, or DNS owned by U1 |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-----------------|
| Next.js application package / App Router root layout | u1-app-shell (chrome modules) + whole app | u2–u6 feature UIs | Compose via C10 AppShell/AuthShell; no domain imports into shell |
| Global stylesheet (theme tokens) | u1-app-shell | All UI Units | Read CSS variables; do not redefine conflicting dark POC tokens |
