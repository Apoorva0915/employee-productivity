# Architecture

## Architecture Analysis

### System Overview

The Employee Productivity Assistant is a single Next.js 15 App Router application. Browser pages under `src/app/` call JSON route handlers under `src/app/api/`. Route handlers delegate to domain modules under `src/lib/`. Persistence is PostgreSQL accessed through Prisma. External calls go to an OpenID Connect provider, Google Gemini or AWS Bedrock for summary narratives, and an SMTP server for digest email.

The application is one npm package at the repository root. There is no separate backend service, queue, or worker process. The digest job is an HTTP endpoint that an external scheduler would call.

### Architectural Style

This is a modular monolith. Pages and API handlers are deployed together by Next.js. Domain logic lives in feature folders under `src/lib/`. The UI is mostly client components that fetch the same-origin API.

Evidence:

- One `package.json` and one Next.js build.
- App Router pages and `route.ts` handlers share `src/app/`.
- Domain services are plain TypeScript modules.
- Prisma is the only persistence client.

### Component Relationships

```mermaid
flowchart LR
  Browser[Browser pages]
  MW[API middleware]
  API[API route handlers]
  Authz[Session and authorization]
  Tasks[Task domain]
  Rem[Reminder domain]
  Sum[Summary domain]
  Org[Organization service]
  Auth[Authentication services]
  Narr[Narrative generation]
  Mail[Email delivery]
  Job[Digest job]
  DB[(PostgreSQL)]
  OIDC[OIDC provider]
  Gemini[Google Gemini]
  Bedrock[AWS Bedrock]
  SMTP[SMTP server]

  Browser --> MW
  MW --> API
  Browser --> API
  API --> Authz
  API --> Tasks
  API --> Rem
  API --> Sum
  API --> Org
  API --> Auth
  API --> Job
  Job --> Rem
  Rem --> Tasks
  Sum --> Tasks
  Sum --> Narr
  Rem --> Mail
  Authz --> DB
  Tasks --> DB
  Rem --> DB
  Org --> DB
  Auth --> DB
  Auth --> OIDC
  Narr --> Gemini
  Narr --> Bedrock
  Mail --> SMTP
```

Text fallback: The browser loads pages and calls API routes. Middleware guards protected API paths. Route handlers use session and authorization helpers and domain modules. Tasks, reminders, organization, and authentication persist through Prisma to PostgreSQL. Authentication can call an OIDC provider. Summaries call the narrative provider. Reminders send mail through the email adapter.

### Data Flow

1. A page checks `GET /api/auth/session` in the browser. If there is no session user, the page sends the browser to `/login`.
2. Protected API calls pass `src/middleware.ts`, which requires the `epa_session` cookie to be present.
3. Handlers decrypt the cookie with `requireSession()` and apply `authorize()`.
4. Zod schemas validate request bodies and selected query parameters.
5. Domain modules read and write PostgreSQL through the shared Prisma client.
6. Summary requests compute counts from tasks and then ask the configured narrative provider for a short narrative.
7. The digest job reads pending tasks and sends email through the SMTP adapter.

### Key Design Decisions

- **App Router monolith.** Pages and APIs share one deployable. This keeps local delivery simple and couples UI and API release together.
- **Encrypted cookie sessions.** `iron-session` stores `userId`, `email`, and `role` in the `epa_session` cookie. There is no server-side session table.
- **Relationship-based read access.** Manager visibility is a `ManagerReportee` row. The stored `manager` role is not consulted by `authorize()`.
- **Problem Details errors.** API failures use `application/problem+json` with `type`, `title`, `status`, and optional `detail`.
- **Zod at JSON boundaries.** Request bodies for auth, tasks, and organization relationships are parsed with Zod.
- **Provider-selected narratives.** `NARRATIVE_PROVIDER` chooses Gemini or Bedrock inside one LangGraph node.
- **Injectable external ports.** Narrative and email senders can be replaced in tests.
- **UTC calendar windows.** Overdue checks and summary periods use UTC day and week boundaries.

### Improvement Opportunities

- Add a shared JSON-body parser so malformed JSON is handled consistently.
- Verify OIDC ID tokens and add PKCE before treating SSO as a production identity path.
- Move the Gemini API key out of the query string.
- Use a TLS-capable SMTP client.
- Make digest idempotency a database uniqueness constraint.
- Extend the role model before adding forecaster personas.
- Add persistence for forecast projects, monthly rows, submissions, and an audit log.

## Interaction Diagrams

### Password sign-in

```mermaid
sequenceDiagram
  participant UI as Login page
  participant API as POST /api/auth/login
  participant Auth as Auth service
  participant DB as PostgreSQL
  participant Session as iron-session
  UI->>API: email and password
  API->>Auth: verifyUser
  Auth->>DB: find user by normalized email
  Auth->>DB: record failure or clear lockout
  Auth-->>API: authenticated user
  API->>Session: save epa_session
  API-->>UI: 200 user id and email
  UI->>UI: navigate to /tasks
```

Text fallback: The login page posts credentials. The login handler verifies the password and lockout state, stores the user in the session cookie, and the page navigates to `/tasks`.

### OpenID Connect sign-in

```mermaid
sequenceDiagram
  participant UI as Login page
  participant Start as GET /api/auth/sso/start
  participant IdP as OIDC provider
  participant CB as GET /api/auth/sso/callback
  participant SSO as SSO user resolver
  participant DB as PostgreSQL
  UI->>Start: open SSO start
  Start->>IdP: discover authorization endpoint
  Start-->>UI: redirect to provider with state cookie
  UI->>IdP: authorization code flow
  IdP-->>CB: code and state
  CB->>IdP: exchange code and read identity
  CB->>SSO: resolveUserForSso
  SSO->>DB: find or link or create user
  CB-->>UI: redirect to /tasks
```

Text fallback: SSO start stores a state cookie and redirects to the provider. The callback checks state, exchanges the code, resolves the local user, saves the session, and redirects to `/tasks`.

### Task creation and manager viewing

```mermaid
sequenceDiagram
  participant UI as Tasks page
  participant API as /api/tasks
  participant Gate as authorizeForSubject
  participant Repo as Task repository
  participant DB as PostgreSQL
  UI->>API: GET /api/tasks?subjectUserId
  API->>Gate: read access for subject
  Gate->>DB: manager_reportees lookup when subject differs
  API->>Repo: listTasksForUser
  Repo->>DB: select tasks
  API-->>UI: tasks with overdue flag
  UI->>API: POST /api/tasks
  API->>Repo: createTask for session user
  Repo->>DB: insert task
  API-->>UI: 201 task
```

Text fallback: The tasks page lists the selected subject's tasks after a read check. Creating a task always uses the signed-in user as owner.

### Daily or weekly summary

```mermaid
sequenceDiagram
  participant UI as Summary page
  participant API as Summary handler
  participant Agg as Summary aggregator
  participant Repo as Task repository
  participant Graph as LangGraph narrative
  participant LLM as Gemini or Bedrock
  UI->>API: GET summary with optional subjectUserId
  API->>API: requireSession and read authorization
  API->>Agg: aggregateSummaryForUser
  Agg->>Repo: load subject tasks
  Agg-->>API: counts and lists
  API->>Graph: generateNarrativeViaLangGraph
  Graph->>LLM: narrative prompt
  LLM-->>Graph: narrative text
  API-->>UI: counts and narrative or bedrockError
```

Text fallback: A summary handler authorizes the subject, aggregates task counts, and asks the narrative graph for prose. A narrative failure still returns the counts.

### Daily digest job

```mermaid
sequenceDiagram
  participant Caller as External caller
  participant Job as POST /api/jobs/digest
  participant Rem as Reminder service
  participant DB as PostgreSQL
  participant Mail as Email service
  Caller->>Job: X-Job-Token
  Job->>Rem: runDailyDigest
  Rem->>DB: load users and pending tasks
  Rem->>DB: check today's email reminder run
  Rem->>Mail: sendDigestEmail
  Rem->>DB: insert reminder_runs row
  Job-->>Caller: 202 sent and skipped
```

Text fallback: The digest endpoint checks the job token, then the reminder service sends one digest per user with pending tasks and records the run.

### Manager-reportee administration

```mermaid
sequenceDiagram
  participant UI as Admin page
  participant API as /api/org/relationships
  participant Authz as authorize admin
  participant Org as Organization service
  participant DB as PostgreSQL
  UI->>API: POST managerEmail and reporteeEmail
  API->>Authz: admin action
  Authz->>DB: read actor role
  API->>Org: assignRelationship
  Org->>DB: insert manager_reportees
  API-->>UI: 201 relationship
```

Text fallback: The admin page asks the relationship API to create a link. The handler requires the database role `pilot_admin`, then the organization service inserts the link.
