# Code Quality Assessment

## Assessment Summary

| Indicator | Rating | Observation |
|---|---|---|
| Naming clarity | good | Functions and modules use domain names. |
| Function size | good | Most domain functions are short and single-purpose. |
| Error handling | fair | Problem-details responses are consistent, but several JSON bodies are parsed without a catch. |
| Test presence | good | 38 test files cover routes, services, and components with mocks. |
| Duplication | fair | Session loading and sign-out are repeated across pages. Reminder and summary query schemas are duplicated. |
| Dead code | fair | A few exported helpers have no production caller. |

## Testing

- Vitest runs with `npm test` (`vitest run`).
- `*.component.test.tsx` and `*.ui.test.tsx` use jsdom. Other tests use the Node environment.
- 38 test files are colocated under `src/`.
- Tests mock Prisma, sessions, narrative providers, and email.
- `src/lib/data-model.test.ts` inspects migration and schema text.
- No coverage provider or coverage threshold is configured.
- No end-to-end or live-database test configuration was found.
- Tests were not executed during this analysis.

## Linting and Types

- `npm run lint` runs `next lint`.
- ESLint and `eslint-config-next` are development dependencies. No ESLint configuration file is present at the repository root.
- No Prettier dependency or configuration file is present.
- TypeScript strict mode is enabled.
- No TODO, FIXME, or HACK comments and no linter suppression comments were found in `src/`.

## CI/CD and Documentation

- No project CI pipeline was found.
- Delivery is local through Docker Compose and npm scripts.
- `README.md` documents the POC, stack, quick start, demo roles, and scripts.
- Inline comments cite internal contract labels.
- Structured JSON logging is in `src/lib/logger.ts`.
- No OpenAPI document exists.

## Technical Debt

| Finding | Location | Impact |
|---|---|---|
| Any authenticated user can list every other user's id and email. | `src/app/api/users/route.ts` | Broad directory exposure. No UI caller was found. |
| Duplicate-email registration returns a generic problem response, while the register page looks for `body.error === "EMAIL_TAKEN"`. | `src/app/api/auth/register/route.ts`, `src/app/register/page.tsx` | The duplicate-email message is not shown. |
| Login, registration, and relationship POST call `req.json()` without catching malformed JSON. | auth and organization routes | Malformed JSON becomes an unhandled error. |
| ID token payload is decoded without signature verification when userinfo does not supply email or subject. | `src/lib/auth/oidc.ts` | Weakens SSO identity assurance. |
| Gemini API key is sent in the request URL query string. | `src/lib/gemini/narrative.ts` | The key can appear in URL logs. |
| SMTP client has no STARTTLS or implicit TLS and reads one response chunk per command. | `src/lib/email/smtp.ts` | Unsuitable for a production mail relay. |
| Digest idempotency is a read-then-write check without a uniqueness constraint. | `src/lib/reminders/service.ts` | Concurrent digest calls can send duplicates. |
| Digest failure logging writes directly to `console.error`. | `src/lib/reminders/service.ts` | Bypasses the shared logger. |
| Every relationship create failure is treated as a duplicate. | `src/lib/org/service.ts` | Other database failures are reported as conflicts. |
| pgvector is enabled and unused. | `prisma/schema.prisma` | Unused extension. |
| `bedrockError` and the LangGraph node name `bedrock` remain when Gemini is the default provider. | summaries and narrative modules | Misleading naming. |
| Session role can differ from the database role until the next sign-in. | `src/lib/session.ts`, admin page | Admin page checks the session role; admin API checks the database role. |
| Admin navigation is shown only when `showAdminNav` is passed, which only the admin page does. | `src/components/shell/PrimaryNav.tsx`, admin page | An administrator cannot reach Admin from other pages' navigation. |
| Task mutation UI ignores unsuccessful mutation responses. | `src/app/tasks/page.tsx` | Failures are silent in the UI. |
| Summary pages render the parsed body even when the request fails. | summary pages | Error bodies can be treated as summaries. |
| One stylesheet holds all application styling, about 745 lines. | `src/app/globals.css` | Styling is concentrated in one file. |
| Roles are changed directly in Postgres. | README.md | No in-app role administration. |
| `dueDate` is accepted as any string and converted with `new Date`. | task routes and `src/lib/tasks/gate.ts` | Invalid date strings are not rejected at the schema. |
| Page routes are not protected by middleware. | `src/middleware.ts` | Pages rely on client-side session checks. |
| SSO callback redirects with `sso=cancelled` or `sso=failed`, and the login page does not read that query. | SSO callback and login page | SSO failures are not explained on the login page. |
| `ReminderChannel.in_app` is defined and never written. | Prisma schema | Unused channel value. |
| `withSessionConfig`, `findPendingForUser`, and `overdueWhere` have no production callers. | session helper and task repository | Unused helpers. |
| `createPrismaMock` is defined and not imported by tests. | `src/test/helpers/prisma-mock.ts` | Unused test helper. |
| Manager-reportee read access does not require the actor role to be `manager`. | `src/lib/authorize.ts` | Any linked user can read a reportee. |
| SSO can replace an existing account's `ssoSubject` when the email matches. | `src/lib/auth/sso.ts` | Email-based account linking. |
| Login page always offers SSO, including when SSO is unconfigured. | `src/app/login/page.tsx` | The start route returns 503 when SSO is unconfigured. |
| Unconfigured SMTP logs a mock digest and still records a reminder run. | `src/lib/email/service.ts`, reminder service | A digest can be recorded without delivery. |

## Forecaster Integration Concerns

- New forecast data needs new Prisma models and a migration.
- Forecaster personas do not match the existing `UserRole` values.
- New API routes inherit the middleware cookie-presence check and should also call `requireSession()` and an authorization check.
- New pages can reuse `AppShell` and `PrimaryNav`.
- The narrative provider path can be reused for an AI advisor, but it currently accepts only summary counts.
- Existing task, reminder, summary, and organization behavior should stay available.
