# Code Structure

## Top-Level Layout (application scope)

```
./
├── src/                 # Application source
├── prisma/              # Schema and migrations
├── package.json         # Dependencies and scripts
├── docker-compose.yml   # Local PostgreSQL + pgvector
├── next.config.ts
├── tsconfig.json
├── vitest.config.ts
├── next-env.d.ts
└── .env.example
```

## `src/` Organization

| Path | Role |
|------|------|
| `src/app/` | App Router: layouts, pages, global CSS, API routes |
| `src/app/api/` | REST Route Handlers grouped by domain (auth, tasks, summaries, reminders, users, health) |
| `src/components/` | Reusable client components (TaskList, ReminderBanner, UserPicker) |
| `src/lib/` | Server-side libraries: services, DB, session, auth helper, dates, logger |
| `src/test/` | Vitest setup, smoke test, Prisma mock helper |

## File Classification

### Model / entity
- `prisma/schema.prisma` — User, Task, ReminderRun enums and tables
- `prisma/migrations/20251215000000_init/migration.sql` — initial DDL

### Controller / handler
- `src/app/api/**/route.ts` — HTTP entrypoints (17 exported methods across 14 files)

### Service / use case
- `src/lib/auth/service.ts` — register, verify
- `src/lib/reminders/service.ts` — in-app reminders, email digest batch
- `src/lib/summaries/service.ts` — daily/weekly aggregation + narrative
- `src/lib/email/service.ts` — digest email sender (mock default)

### Repository / DAO
- `src/lib/tasks/repository.ts` — task CRUD, overdue queries, user listing helper

### Middleware / cross-cutting
- `src/lib/api/auth.ts` — `requireSession`
- `src/lib/session.ts` — iron-session configuration
- `src/lib/logger.ts` — structured JSON logging

### Utility
- `src/lib/dates.ts` — UTC windows and overdue predicate

### Configuration / infrastructure
- `src/lib/db.ts` — Prisma singleton
- `src/lib/bedrock/langgraph.ts` — Bedrock client + compiled graph

### Presentation
- `src/app/**/page.tsx` — home, login, register, tasks, summaries
- `src/components/*.tsx` — UI building blocks
- `src/app/layout.tsx`, `src/app/globals.css`

### Test
- `src/**/*.test.ts`, `src/**/*.component.test.tsx`
- `src/test/helpers/prisma-mock.ts`

## Import / Dependency Patterns

- Alias `@/*` → `src/*` (tsconfig + vitest).
- API routes depend on `@/lib/api/auth` and domain services/repositories.
- Services depend on `prisma` and other services (reminders → email; summaries → bedrock).
- Client pages import `@/lib/dates` for client-side overdue display (shared pure functions).
- No circular imports observed among application files.

## Code Patterns

- **Result objects**: auth service returns `{ ok, user } | { ok: false, error }`.
- **Zod** validation at API boundary for JSON bodies.
- **Discriminated auth guard**: `requireSession` returns `{ user }` or `{ response }`.
- **Test seams**: `setBedrockInvoker`, `setEmailSender`, Prisma mocks in tests.