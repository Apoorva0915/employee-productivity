# API Documentation

## API Surface

The application exposes 19 App Router route modules and 25 HTTP method handlers under `/api`. There is no OpenAPI document and no API version prefix. Successful responses are JSON. Errors use `application/problem+json`.

No request rate limiting is implemented. Login lockout is the only throttle.

## Shared Conventions

### Session

`requireSession()` reads the encrypted `epa_session` cookie. A missing session user returns 401. A blank `SESSION_SECRET` returns 503.

`src/middleware.ts` runs only on `/api/:path*`. It rejects a request that lacks the `epa_session` cookie unless the path is public. It checks cookie presence only.

Public API paths:

- `/api/health`
- `/api/auth/register`
- `/api/auth/login`
- `/api/auth/logout`
- `/api/auth/session`
- `/api/auth/sso/start`
- `/api/auth/sso/callback`
- `/api/jobs/digest`

### Error body

```json
{
  "type": "about:blank",
  "title": "Unauthorized",
  "status": 401,
  "detail": "Authentication required"
}
```

### Subject access

`subjectUserId` selects whose data is read. It defaults to the signed-in user. A different subject is allowed only for a read when a manager-reportee link exists. Mutations are allowed only for the owner.

## Endpoints

### Authentication

| Method | Path | Auth | Request | Success |
|---|---|---|---|---|
| POST | `/api/auth/register` | Public | JSON `email`, `password` (minimum 8) | 200 `{ user: { id, email } }` and a session cookie |
| POST | `/api/auth/login` | Public | JSON `email`, `password` | 200 `{ user: { id, email } }` and a session cookie |
| POST | `/api/auth/logout` | Public path; destroys the cookie | none | 204 |
| GET | `/api/auth/session` | Public path | none | 200 `{ user }` or `{ user: null }` |
| GET | `/api/auth/sso/start` | Public | none | Redirect to the OIDC provider |
| GET | `/api/auth/sso/callback` | Public | Query `code`, `state`, optional `error` | Redirect to `/tasks` or `/login` |

Registration and login return 422 for an invalid body. Login returns 401 for invalid credentials and 429 when the account is locked. Registration returns 422 when the account cannot be created. SSO start returns 503 when SSO is unconfigured or discovery fails. SSO callback redirects to `/login?sso=cancelled` or `/login?sso=failed` on failure.

### Tasks

| Method | Path | Auth | Request | Success |
|---|---|---|---|---|
| GET | `/api/tasks` | Session and read access | Optional query `subjectUserId` | 200 `{ tasks }` |
| POST | `/api/tasks` | Session | JSON `title`, optional `dueDate` | 201 `{ task }` |
| PATCH | `/api/tasks/[id]` | Session and mutate access | JSON optional `title`, optional `dueDate` | 200 `{ task }` |
| DELETE | `/api/tasks/[id]` | Session and mutate access | Path `id` | 204 |
| POST | `/api/tasks/[id]/complete` | Session and mutate access | Path `id` | 200 `{ task }` |

A task response is the Prisma `Task` plus boolean `overdue`. PATCH and complete return 403 when the task is not pending. Missing tasks return 404. Invalid bodies return 422.

### Reminders

| Method | Path | Auth | Request | Success |
|---|---|---|---|---|
| GET | `/api/reminders` | Session and read access | Optional query `subjectUserId` | 200 `{ items }` |
| GET | `/api/reminders/in-app` | Session and read access | Optional query `subjectUserId` | 200 `{ items }` |

Both reminder routes call `handleGetReminders`. Each item is `{ taskId, title, overdue }`.

### Summaries

| Method | Path | Auth | Request | Success |
|---|---|---|---|---|
| GET | `/api/summaries/daily` | Session and read access | Optional query `subjectUserId` | 200 summary |
| GET | `/api/summaries/weekly` | Session and read access | Optional query `subjectUserId` | 200 summary |

Summary body fields: `completedCount`, `pendingCount`, `overdueCount`, `narrative`, `bedrockError`, `completed`, `pending`, `period`, `start`, `end`. A legacy `userId` query is ignored.

### Organization and users

| Method | Path | Auth | Request | Success |
|---|---|---|---|---|
| GET | `/api/org/relationships` | Session and database `pilot_admin` | none | 200 array of relationships |
| POST | `/api/org/relationships` | Session and database `pilot_admin` | JSON `managerEmail`, `reporteeEmail` | 201 relationship |
| DELETE | `/api/org/relationships/[id]` | Session and database `pilot_admin` | Path `id` | 204 |
| GET | `/api/org/reportees` | Session | none | 200 `{ reportees }` |
| GET | `/api/users` | Session | none | 200 `{ users }` with every other user's `id` and `email` |

A relationship row contains `id`, `managerId`, `reporteeId`, `managerEmail`, `reporteeEmail`, and `createdAt`. A duplicate pair returns 409. An unknown user or a self-link returns 422.

### Jobs and health

| Method | Path | Auth | Request | Success |
|---|---|---|---|---|
| POST | `/api/jobs/digest` | Header `X-Job-Token` | Optional header `X-Job-Id` | 202 `{ sent, skipped }` |
| GET | `/api/health` | Public | none | 200 `{ status, database }` |

The digest token is compared with `DIGEST_JOB_TOKEN`. An unset token fails closed with 401. Health always returns HTTP 200. `status` is `ok` or `degraded`, and `database` is a boolean.

## Outbound Integrations

| Integration | Caller | Contract |
|---|---|---|
| Google Gemini | `src/lib/gemini/narrative.ts` | POST `generateContent` for `GEMINI_MODEL` |
| AWS Bedrock Runtime | `src/lib/bedrock/langgraph.ts` | `InvokeModel` with an Anthropic messages body |
| OIDC provider | `src/lib/auth/oidc.ts` | Discovery, token exchange, and userinfo |
| SMTP | `src/lib/email/smtp.ts` | Plain SMTP for digest mail |

## Internal Contracts

- `authorize({ actorUserId, targetUserId, action })` where action is `read`, `mutate`, or `admin`.
- Task repository functions used by reminders and summaries.
- `NarrativePort` and `EmailSender` are injectable ports.
- `requireSession()` and `problemResponse()` are shared API helpers.
