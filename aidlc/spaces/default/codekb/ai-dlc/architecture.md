# Architecture

## Architecture Analysis

### System Overview

A **layered monolith**: Next.js 15 App Router hosts React client pages and colocated Route Handler APIs. Server-side services encapsulate business logic; Prisma provides persistence to PostgreSQL (pgvector image in Docker, vector extension enabled but unused in models). AWS Bedrock supplies LLM narrative generation behind a minimal LangGraph workflow.

### Architectural Style

**Monolithic full-stack (Next.js)** with clear internal layering:

- **Presentation**: `src/app/**/page.tsx`, `src/components/*`
- **API / controllers**: `src/app/api/**/route.ts`
- **Domain services**: `src/lib/*/service.ts`
- **Persistence**: `src/lib/tasks/repository.ts`, Prisma models
- **Infrastructure**: `src/lib/db.ts`, `src/lib/bedrock/langgraph.ts`, `src/lib/email/service.ts`, `src/lib/session.ts`

### Component Relationships

```mermaid
flowchart TB
  subgraph client [Browser]
    Pages[React Pages]
    Components[UI Components]
  end
  subgraph next [Next.js Server]
    Routes[API Route Handlers]
    AuthMW[requireSession]
    AuthSvc[Auth Service]
    TaskRepo[Task Repository]
    RemSvc[Reminder Service]
    SumSvc[Summary Service]
    EmailSvc[Email Service]
    Bedrock[LangGraph + Bedrock]
    Session[iron-session]
    Prisma[Prisma Client]
  end
  subgraph data [Data & External]
    PG[(PostgreSQL)]
    BR[AWS Bedrock]
  end
  Pages --> Routes
  Components --> Pages
  Routes --> AuthMW
  AuthMW --> Session
  Routes --> AuthSvc
  Routes --> TaskRepo
  Routes --> RemSvc
  Routes --> SumSvc
  RemSvc --> TaskRepo
  RemSvc --> EmailSvc
  SumSvc --> TaskRepo
  SumSvc --> Bedrock
  AuthSvc --> Prisma
  TaskRepo --> Prisma
  RemSvc --> Prisma
  Prisma --> PG
  Bedrock --> BR
```

*Text fallback:* Browser pages call REST APIs under `/api/*`. APIs require a session except health. Services use Prisma for users, tasks, and reminder runs. Summaries call Bedrock through LangGraph. Email digests are mocked unless a test injector is set.

### Data Flow

1. **Auth**: POST login/register validates credentials via bcrypt, writes `userId` and `email` into iron-session cookie.
2. **Tasks**: CRUD flows through repository with `userId` scoping on each row; APIs accept optional `userId` override for demo multi-user viewing.
3. **Reminders**: In-app path loads pending and overdue pending sets; email path iterates all users, sends plain-text digest, logs `reminder_runs`.
4. **Summaries**: Load all user tasks, filter in memory for windows, invoke Bedrock for narrative; errors set `bedrockError` without failing the HTTP response.

### Key Design Decisions

| Decision | Implication |
|----------|-------------|
| Colocated API routes in App Router | Simple deploy as one Next.js app; no separate BFF |
| Repository only for tasks | User listing mixed into task repository (`listUsersExcept`) |
| UTC date helpers centralized | Consistent overdue logic client- and server-side |
| LangGraph with one node | Satisfies “agent” integration with low complexity; easy to extend |
| Injectable Bedrock/email in tests | `setBedrockInvoker`, `setEmailSender` enable unit tests without AWS |
| Mock email by default | POC-friendly; production needs real provider |

### Improvement Opportunities

- Introduce authorization roles (self vs admin) instead of open `userId` query params.
- Move digest trigger to secured scheduler/cron with service account.
- Use pgvector or remove extension to reduce operational surface.
- Extract shared API error/validation patterns; add OpenAPI or typed client.
- Add edge-appropriate caching for session and health; structured tracing beyond JSON logs.

## Interaction Diagrams

### Sign-in and load tasks

```mermaid
sequenceDiagram
  participant U as User
  participant LP as Login Page
  participant API as POST /api/auth/login
  participant Auth as Auth Service
  participant DB as PostgreSQL
  participant TP as Tasks Page
  participant TA as GET /api/tasks
  participant Repo as Task Repository

  U->>LP: Submit credentials
  LP->>API: email, password
  API->>Auth: verifyUser
  Auth->>DB: find user, bcrypt compare
  Auth-->>API: user id
  API-->>LP: Set session cookie
  LP->>TP: Navigate /tasks
  TP->>TA: userId query
  TA->>Repo: listTasksByUser
  Repo->>DB: findMany tasks
  DB-->>Repo: rows
  Repo-->>TA: tasks
  TA-->>TP: JSON tasks
```

### Daily summary with Bedrock

```mermaid
sequenceDiagram
  participant U as User
  participant SP as Summary Page
  participant API as GET /api/summaries/daily
  participant Sum as Summary Service
  participant DB as PostgreSQL
  participant LG as LangGraph
  participant BR as Bedrock

  U->>SP: Open daily summary
  SP->>API: userId
  API->>Sum: buildDailySummary
  Sum->>DB: all tasks for user
  DB-->>Sum: tasks
  Sum->>Sum: filter completed/pending/overdue
  Sum->>LG: generateNarrativeViaLangGraph
  LG->>BR: InvokeModel Claude
  BR-->>LG: narrative text
  LG-->>Sum: narrative
  Sum-->>API: SummaryPayload
  API-->>SP: JSON summary
  SP-->>U: Show counts + narrative
```

*If Bedrock throws, summary returns counts with `bedrockError: true` and `narrative: null`.*