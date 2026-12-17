# Logical Components — u2-foundation

**Upstream:** functional-spec, NFR designs, IdentityAuth / AccessControl / OrgHierarchy, C1, C7.

## Component inventory

| Logical component | Responsibility | Failure domain | Blast radius | Shared resources |
|-------------------|----------------|----------------|--------------|------------------|
| AuthRoutes | register/login/logout/SSO start+callback HTTP | Auth handlers | Sign-in UX | Prisma, session, hash, OIDC client |
| SessionGate | Create/read/destroy signed cookie; fail-closed secret | Session crypto/config | All authenticated APIs | SESSION_SECRET |
| LockoutPolicy | Window counter + lockedUntil | Login path | Local login only | User row |
| AuthorizePort | C7 `authorize` read/mutate/admin | Policy evaluation | Feature Units + org | Prisma ManagerReportee |
| OrgRoutes | list/assign/remove relationships; reportees list | Org HTTP | Admin + picker data | Prisma, AuthorizePort |
| AuthAdminUI | `/login`, `/register`, SSO UX, `/admin` screens | UI composition | Auth/admin UX | U1 AuthShell / AppShell |

## Isolation strategy

- **U2 ↔ U1:** Pages compose into AuthShell/AppShell; U2 owns behaviour and handlers.
- **U2 ↔ U3/U4/U6:** Feature Units import AuthorizePort only; no open userId without it.
- **U2 ↔ U7:** Auth routes log via StructuredLogger; middleware excludes `/api/health`.
- **Failure:** Missing secret blocks sessions globally for auth; does not invent insecure defaults.

## Mapping to infrastructure (later)

| Logical | Physical (this release) |
|---------|-------------------------|
| AuthRoutes / OrgRoutes | Next.js Route Handlers under `src/app/api/auth`, `src/app/api/org` |
| SessionGate | iron-session (or equiv) + env SESSION_SECRET |
| AuthorizePort | `src/lib/authorize.ts` (or AccessControl module) |
| AuthAdminUI | App Router pages under `/login`, `/register`, `/admin` |
| Deploy | Same Next.js process + Compose Postgres (NFR5) |

```mermaid
flowchart LR
  Browser --> AuthRoutes
  Browser --> OrgRoutes
  AuthRoutes --> SessionGate
  AuthRoutes --> LockoutPolicy
  OrgRoutes --> AuthorizePort
  Features["U3/U4/U6"] --> AuthorizePort
  AuthorizePort --> PG["PostgreSQL"]
  AuthRoutes --> PG
  SessionGate --> Cookie["Signed cookie"]
```

*Text fallback:* Browser hits AuthRoutes/OrgRoutes; SessionGate issues cookies; Features and OrgRoutes call AuthorizePort against Postgres.
