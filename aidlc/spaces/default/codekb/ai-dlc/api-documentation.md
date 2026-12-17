# API Documentation

Base URL: same origin as the Next.js app. JSON request/response bodies unless noted.

## Authentication

- **Mechanism**: Encrypted cookie `epa_session` via `iron-session` (`src/lib/session.ts`).
- **Protected routes**: All `/api/*` except `GET /api/health` call `requireSession()` → `401` with `{ "error": "UNAUTHORIZED" }` if absent.
- **Session inspection**: `GET /api/auth/session` returns `{ user: null }` or `{ user: { id, email } }`.

## Endpoints

### Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | No | `{ status: "ok" \| "degraded", database: boolean }` |

### Auth

| Method | Path | Auth | Body | Success | Errors |
|--------|------|------|------|---------|--------|
| POST | `/api/auth/register` | No | `{ email, password }` (password min 8) | `200` `{ user: { id, email } }`, sets session | `400` INVALID_BODY, `409` EMAIL_TAKEN |
| POST | `/api/auth/login` | No | `{ email, password }` | `200` `{ user }`, sets session | `400`, `401` INVALID_CREDENTIALS |
| POST | `/api/auth/logout` | No* | — | `{ ok: true }`, destroys session | — |
| GET | `/api/auth/session` | No* | — | user or null | — |

\*Logout/session do not require existing session but operate on cookie if present.

### Users

| Method | Path | Auth | Response |
|--------|------|------|----------|
| GET | `/api/users` | Yes | `{ users: [{ id, email }] }` — all users except current session user |

### Tasks

| Method | Path | Auth | Query / Body | Notes |
|--------|------|------|--------------|-------|
| GET | `/api/tasks` | Yes | `userId?` (defaults to session user) | `{ tasks: Task[] }` |
| POST | `/api/tasks` | Yes | `{ title, dueDate?, userId? }` | `201` `{ task }`; `dueDate` ISO date string or null |
| PATCH | `/api/tasks/[id]` | Yes | `{ title?, dueDate?, status?, userId? }` | `404` NOT_FOUND if task not owned by resolved userId |
| DELETE | `/api/tasks/[id]` | Yes | `userId?` query | `404` or `{ ok: true }` |

**Task JSON shape** (Prisma): `id`, `userId`, `title`, `dueDate`, `status`, `completedAt`, `createdAt`, `updatedAt`.

### Reminders

| Method | Path | Auth | Query | Response |
|--------|------|------|-------|----------|
| GET | `/api/reminders/in-app` | Yes | `userId?` | `{ items: [{ id, title, dueDate, overdue }] }` |
| POST | `/api/reminders/digest` | Yes | — | Runs email digest for **all users**; `{ ranAt, results: [{ userId, sent, titleCount }] }` |

### Summaries

| Method | Path | Auth | Query | Response |
|--------|------|------|-------|----------|
| GET | `/api/summaries/daily` | Yes | `userId?` | `{ summary: SummaryPayload }` |
| GET | `/api/summaries/weekly` | Yes | `userId?` | same shape, `period: "weekly"` |

**SummaryPayload**: `period`, `start`, `end`, `completed[]`, `pending[]`, `overdueCount`, `narrative`, `bedrockError`.

## Internal Integration APIs

| Integration | SDK | Config (env) |
|-------------|-----|----------------|
| PostgreSQL | Prisma | `DATABASE_URL` |
| AWS Bedrock | `@aws-sdk/client-bedrock-runtime` | `BEDROCK_REGION`, `BEDROCK_MODEL_ID`, AWS credentials chain |
| Email | Custom mock + optional inject | `.env.example` SMTP_* not wired in implementation |

## Authorization Gaps (for productization)

- Any authenticated client may pass `userId` to read or mutate another user's tasks and summaries.
- `POST /api/reminders/digest` is not restricted to admins or schedulers.