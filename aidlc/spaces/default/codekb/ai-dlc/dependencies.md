# Dependencies

## External Dependencies

Runtime dependencies are Next.js, React, React DOM, Prisma Client, Zod, iron-session, bcryptjs, LangGraph, and the AWS Bedrock Runtime client. Development dependencies are TypeScript, Prisma, Vitest, Testing Library, jsdom, ESLint, and type packages. Versions are listed in `technology-stack.md`.

External services:

- PostgreSQL
- Google Gemini HTTPS API
- AWS Bedrock Runtime
- An OIDC identity provider
- SMTP

No package workspace or internal npm package exists.

## Internal Module Dependencies

| Consumer | Internal dependencies |
|---|---|
| `src/app/layout.tsx` | `src/app/globals.css` |
| `src/app/login/page.tsx`, `src/app/register/page.tsx` | `src/components/shell` |
| `src/app/tasks/page.tsx` | TaskList, ReminderBanner, UserPicker, shell |
| `src/app/summaries/*/page.tsx` | shell |
| `src/app/admin/page.tsx` | shell |
| `src/app/api/auth/*` | auth service, OIDC, SSO resolver, session, problem responses |
| `src/app/api/tasks*` | session helper, task gate, task mapper, task mutation, task repository |
| `src/app/api/reminders*` | reminder HTTP handler |
| `src/app/api/summaries/*` | summary HTTP handler |
| `src/app/api/org/*` | session helper, authorization, organization service |
| `src/app/api/users/route.ts` | session helper, task repository |
| `src/app/api/jobs/digest/route.ts` | digest HTTP handler |
| `src/app/api/health/route.ts` | database client, logger |
| `src/lib/tasks/gate.ts` | authorization, problem responses |
| `src/lib/tasks/mutate.ts` | task gate, task repository, problem responses |
| `src/lib/tasks/repository.ts` | database client, dates |
| `src/lib/reminders/service.ts` | task repository, email service, reminder projector, database client, dates |
| `src/lib/summaries/aggregator.ts` | task repository, dates |
| `src/lib/summaries/service.ts` | summary aggregator, narrative graph, logger |
| `src/lib/bedrock/langgraph.ts` | Gemini narrative, logger |
| `src/lib/jobs/http.ts` | job gate, reminder service, problem responses, logger |
| `src/lib/auth/service.ts` | lockout, database client, session types |
| `src/lib/auth/sso.ts` | database client, session types |
| `src/lib/org/service.ts` | database client |
| `src/lib/authorize.ts` | database client |

```mermaid
flowchart TD
  Pages --> Shell
  Pages --> API
  API --> Domain
  Domain --> DBClient[src/lib/db.ts]
  Summaries --> TasksRepo[src/lib/tasks/repository.ts]
  Reminders --> TasksRepo
  Summaries --> Narrative
  Reminders --> Email
  Jobs --> Reminders
  DBClient --> Prisma
```

Text fallback: Pages depend on the shell and the API. API routes depend on domain modules. Domain modules depend on the shared database client. Summaries and reminders depend on the task repository.

## Dependency Observations

- The task repository is the shared read path for tasks, reminders, and summaries.
- `GET /api/users` depends on `listUsersExcept` from the task repository.
- No circular imports were observed among the domain modules.
- `withSessionConfig`, `findPendingForUser`, and `overdueWhere` have no production callers.
- `isPasswordHashed` is used only by its unit test.
- Shell modules are kept independent of domain services by `src/components/shell/shell-isolation.test.ts`.
