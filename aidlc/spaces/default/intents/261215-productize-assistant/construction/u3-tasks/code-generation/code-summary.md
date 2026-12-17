# Code Summary — u3-tasks

## Delivered

- **C8 task query port** (`src/lib/tasks/repository.ts`): `listTasksForUser`, `listPendingOverdue` exports; `getTaskById` for mutate paths.
- **Overdue projection** (`src/lib/tasks/mapper.ts`): derived `overdue` on API responses (pending + `dueDate` before start of today UTC).
- **Authorize + validation** (`src/lib/tasks/gate.ts`, `src/lib/tasks/mutate.ts`): Zod create/patch (trimmed title); C7 `authorize` on list (`subjectUserId`) and mutate (task owner).
- **Task HTTP (C2)** (`src/app/api/tasks/*`): `GET`/`POST` on collection; `PATCH`/`DELETE` and `POST …/complete` on item; problem+json errors; `DELETE` → 204; create owner = session only.
- **Tasks UI** (`src/app/tasks/page.tsx`, `src/components/TaskList.tsx`): AppShell; reportees picker via `GET /api/org/reportees`; `subjectUserId` list fetch; read-only reportee view; inline edit + complete/delete for self; reminder banner host for U4.

## Test commands

- Unit-scoped: `npx vitest run src/lib/tasks src/lib/dates src/app/api/tasks src/app/api/api.test.ts`
- Full suite: `npm test` (green).

## Lint / build

- `npm run lint` — brownfield Next.js prompts for interactive ESLint setup (no committed config).
- `npm run build` — may hit Windows `EPERM` on `prisma generate` if the query engine DLL is locked; retry with processes not holding `node_modules/.prisma`.

## Non-changes (per plan)

U2 auth/org, U4 digest logic, U6 summaries, U1 shell tokens, U7 health/logger, Prisma schema shape (existing `Task` + `@@index([userId])`).