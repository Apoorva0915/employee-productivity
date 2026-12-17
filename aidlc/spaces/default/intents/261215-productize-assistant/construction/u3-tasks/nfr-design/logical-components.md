# Logical Components — u3-tasks

**Upstream:** functional-spec, NFR designs, TaskManagement, C2, C7, C8.

## Component inventory

| Logical component | Responsibility | Failure domain | Blast radius | Shared resources |
|-------------------|----------------|----------------|--------------|------------------|
| TaskRoutes | C2 HTTP: list/create/patch/complete/delete | Task handlers | Task API UX | Prisma, AuthorizePort, Session |
| TaskRepository | Prisma CRUD + C8 `listTasksForUser` / `listPendingOverdue` | Persistence | Task data + U4/U6 consumers | PostgreSQL |
| OverdueProjector | Derive `overdue` boolean (start-of-today UTC) | Pure projection | List/C8 responses | Clock UTC |
| TaskAuthorizeGate | Thin wrapper calling U2 `authorize` before repo | Authz deny | Cross-user reads / mutates | AuthorizePort |
| TasksUI | S2/S3 under AppShell; inline edit; reportee picker; banner host | UI composition | Tasks screens | U1 AppShell, U2 reportees, U4 banner API |
| TaskValidation | Zod schemas for title/dueDate/subjectUserId | 422 boundary | Invalid writes | — |

## Isolation strategy

- **U3 ↔ U2:** Import session + `authorize` + reportees API; never reimplement org graph.
- **U3 ↔ U1:** Pages compose into AppShell; U3 owns task behaviour.
- **U3 ↔ U4/U6:** Export C8 helpers; callers authorize first; U3 hosts banner slot only.
- **U3 ↔ U7:** Log via StructuredLogger; no health ownership.
- **Failure:** Authorize deny stops before Prisma read of another user’s tasks.

## Mapping to infrastructure (later)

| Logical | Physical (this release) |
|---------|-------------------------|
| TaskRoutes | Next.js Route Handlers under `src/app/api/tasks` |
| TaskRepository / C8 | `src/lib/tasks/repository.ts` (or equivalent) |
| OverdueProjector | `src/lib/dates` + response mapper |
| TasksUI | App Router `/tasks` (+ manager subject query) |
| Deploy | Same Next.js process + Compose Postgres (NFR5.5) |

```mermaid
flowchart LR
  Browser --> TasksUI
  Browser --> TaskRoutes
  TasksUI --> Reportees["U2 reportees"]
  TasksUI --> Banner["U4 reminders API"]
  TaskRoutes --> TaskAuthorizeGate
  TaskAuthorizeGate --> Authz["U2 authorize"]
  TaskRoutes --> TaskRepository
  TaskRepository --> PG["PostgreSQL Task"]
  U4U6["U4 / U6"] --> TaskRepository
```

*Text fallback:* Browser uses TasksUI and TaskRoutes; routes authorize via U2 then hit TaskRepository/Postgres; U4/U6 call the same repository helpers after their own authorize.
