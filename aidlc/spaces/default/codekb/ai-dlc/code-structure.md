# Code Structure

## Package Organization

The repository is one private npm package, `employee-productivity-assistant`. Application source is under `src/`. Database schema and migrations are under `prisma/`.

```text
.
├── package.json
├── package-lock.json
├── tsconfig.json
├── next.config.ts
├── vitest.config.ts
├── docker-compose.yml
├── .env.example
├── README.md
├── .gitignore
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── src/
    ├── middleware.ts
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── globals.css
    │   ├── login/page.tsx
    │   ├── register/page.tsx
    │   ├── tasks/page.tsx
    │   ├── admin/page.tsx
    │   ├── summaries/daily/page.tsx
    │   ├── summaries/weekly/page.tsx
    │   └── api/
    ├── components/
    │   ├── TaskList.tsx
    │   ├── ReminderBanner.tsx
    │   ├── UserPicker.tsx
    │   └── shell/
    ├── lib/
    └── test/
```

## File Classification

| Category | Location | Responsibility |
|---|---|---|
| Page | `src/app/**/page.tsx` | Browser screens for home, login, registration, tasks, summaries, and admin |
| Layout | `src/app/layout.tsx` | Root HTML document, fonts, and metadata |
| Controller/Handler | `src/app/api/**/route.ts` | HTTP entry points |
| Middleware | `src/middleware.ts` | Cookie-presence gate for protected API paths |
| Service/UseCase | `src/lib/auth/`, `src/lib/org/`, `src/lib/reminders/`, `src/lib/summaries/`, `src/lib/jobs/` | Domain operations |
| Repository/DAO | `src/lib/tasks/repository.ts`, `src/lib/db.ts` | Prisma access |
| Model/Entity | `prisma/schema.prisma` | Database models |
| Migration | `prisma/migrations/` | SQL schema changes |
| UI component | `src/components/` | Task list, reminder banner, user picker, and shell |
| Utility/Helper | `src/lib/dates.ts`, `src/lib/logger.ts`, `src/lib/api/problem.ts` | Dates, logging, and error responses |
| Adapter | `src/lib/gemini/`, `src/lib/bedrock/`, `src/lib/email/`, `src/lib/auth/oidc.ts` | External integrations |
| Test | colocated `*.test.ts` and `*.test.tsx`, `src/test/` | Vitest tests and setup |
| Static/Asset | `src/app/globals.css` | Application styling |
| Configuration | root config files and `.env.example` | Build, test, and environment names |

## Pages

| Path | File | Kind |
|---|---|---|
| `/` | `src/app/page.tsx` | Server page with links to sign-in, registration, and tasks |
| `/login` | `src/app/login/page.tsx` | Client sign-in form and SSO link |
| `/register` | `src/app/register/page.tsx` | Client registration form |
| `/tasks` | `src/app/tasks/page.tsx` | Client task list, create form, reminders, and reportee picker |
| `/summaries/daily` | `src/app/summaries/daily/page.tsx` | Client daily summary |
| `/summaries/weekly` | `src/app/summaries/weekly/page.tsx` | Client weekly summary |
| `/admin` | `src/app/admin/page.tsx` | Client pilot-admin relationship manager |

Authenticated pages load the session from the browser. Middleware does not protect page paths.

## Code Patterns

- **Route handler plus domain module.** Several API routes are thin wrappers around an `http.ts` handler. Task and organization routes contain more of the request handling inline.
- **Gate modules.** `gate.ts` files hold Zod schemas and authorization adapters.
- **Repository functions.** Task persistence is centralized in `src/lib/tasks/repository.ts`. Auth, organization, and reminder services call Prisma directly.
- **Mapper.** `src/lib/tasks/mapper.ts` adds the derived `overdue` field.
- **Result objects.** Auth and organization services return `{ ok: true }` or `{ ok: false, error }`.
- **Path alias.** `@/*` maps to `./src/*`.
- **Client components.** Interactive pages use `"use client"` and `fetch`.
- **Colocated tests.** Test files sit beside the modules they cover.
- **Shell slots.** `AppShell` accepts `headerNav`, `viewingPicker`, and children.

## Persistence Model

| Model | Table | Notes |
|---|---|---|
| `User` | `users` | Email, optional password hash, role, optional SSO subject, lockout fields |
| `Task` | `tasks` | Owner, title, optional date-only due date, status, completion time |
| `ManagerReportee` | `manager_reportees` | Unique manager-reportee pair, cascade delete |
| `ReminderRun` | `reminder_runs` | User, channel (`in_app` or `email`), run time, payload summary |

Migrations:

1. `20251215000000_init` creates the vector extension, users, tasks, and reminder runs.
2. `20251216000000_u2_foundation` adds roles, SSO subject, lockout columns, and manager-reportee links, and makes the password hash optional.
3. `20251217000000_u4_reminder_run_day_index` adds the `(user_id, channel, ran_at)` index on reminder runs.

## Conventions

- TypeScript with `strict: true`.
- Named exports for domain functions.
- camelCase identifiers.
- Prisma models map to snake_case table columns.
- API errors use problem details.
- Tests are colocated and mock external dependencies.

## Integration Points for New Features

A new forecaster feature would fit as pages under `src/app/`, route handlers under `src/app/api/`, domain modules under `src/lib/`, and Prisma models. The primary navigation list in `src/components/shell/PrimaryNav.tsx` and the `ActiveNav` union would need new entries for new pages.
