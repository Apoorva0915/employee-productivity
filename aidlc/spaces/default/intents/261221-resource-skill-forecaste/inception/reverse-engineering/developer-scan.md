## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - ./
  - src/app/ (pages, layout, global styles, and every API route handler)
  - src/components/ (TaskList, ReminderBanner, UserPicker, shell/)
  - src/lib/ (api, auth, tasks, org, reminders, email, summaries, gemini, bedrock, jobs, session, authorize, dates, logger, db, and colocated tests)
  - src/middleware.ts
  - src/test/
  - prisma/schema.prisma
  - prisma/migrations/ (all three migration SQL files and migration_lock.toml)
  - package.json
  - package-lock.json (direct dependency versions)
  - tsconfig.json
  - next.config.ts
  - vitest.config.ts
  - docker-compose.yml
  - .env.example (variable names and non-secret defaults only)
  - README.md
  - .gitignore (project application ignore rules)
  - .gitattributes
- **Skimmed only**:
  - package-lock.json transitive dependency tree beyond the direct packages
- **Left out**:
  - node_modules/
  - .next/
  - .env (ignored; secret values were not read)
  - next-env.d.ts (ignored generated file)
  - .git/
  - .cursor/
  - aidlc/ (AI-DLC workspace, including prior code knowledge base)
  - AGENTS.md (AI-DLC whole-file root integration)

The separate Project Forecaster folder named in the intent is outside this workspace and was not scanned.

### Packages Found
- employee-productivity-assistant — Next.js web application (single npm package, version 0.1.0, private) — TypeScript — Employee Productivity Assistant: local accounts and SSO, task tracking, in-app and email reminders, daily and weekly AI summaries, manager-to-reportee visibility, and pilot-admin relationship management.

No workspace packages or monorepo configuration exist. There is one application package at the repository root.

### Build System
- **Type**: npm with lockfileVersion 3; Next.js build (`prisma generate && next build`); Prisma for schema generation and migrations.
- **Config Files**: package.json, package-lock.json, tsconfig.json, next.config.ts, vitest.config.ts, prisma/schema.prisma, prisma/migrations/migration_lock.toml, docker-compose.yml, .env.example.
- **Build Dependencies**: `npm run build` runs `prisma generate` before `next build`; `postinstall` runs `prisma generate`. The app depends on PostgreSQL started by Docker Compose (`pgvector/pgvector:pg16`, host port 5440, database `productivity_assistant`).
- **Scripts**: `dev` (`next dev`), `build`, `start` (`next start`), `lint` (`next lint`), `test` (`vitest run`), `db:migrate` (`prisma migrate deploy`), `db:push` (`prisma db push`), `postinstall`.

### APIs Discovered
- REST (Next.js App Router route handlers) — src/app/api/ — 19 route modules, 25 HTTP method handlers:
  - Authentication: POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/session, GET /api/auth/sso/start, GET /api/auth/sso/callback
  - Tasks: GET and POST /api/tasks, PATCH and DELETE /api/tasks/[id], POST /api/tasks/[id]/complete
  - Reminders: GET /api/reminders, GET /api/reminders/in-app
  - Summaries: GET /api/summaries/daily, GET /api/summaries/weekly
  - Organization: GET and POST /api/org/relationships, DELETE /api/org/relationships/[id], GET /api/org/reportees
  - Users: GET /api/users
  - Jobs: POST /api/jobs/digest
  - Health: GET /api/health
- Outbound external APIs:
  - Google Gemini `generateContent` over HTTPS (src/lib/gemini/narrative.ts)
  - AWS Bedrock Runtime `InvokeModel` (src/lib/bedrock/langgraph.ts)
  - OIDC provider discovery, token, and userinfo endpoints (src/lib/auth/oidc.ts)
  - SMTP over a plain TCP socket (src/lib/email/smtp.ts)
- Internal module contracts: task repository functions used by reminders and summaries; `authorize` used by task, reminder, summary, and organization routes; injectable narrative and email ports for tests.

Pages: `/`, `/login`, `/register`, `/tasks`, `/summaries/daily`, `/summaries/weekly`, `/admin`.

### Frameworks & Libraries
- next — ^15.1.0 (lock 15.5.29) — App Router application framework and route handlers
- react / react-dom — ^19.0.0 (lock 19.3.1) — UI
- typescript — ^5.8.2 (lock 5.9.3) — language, `strict: true`
- @prisma/client / prisma — ^6.5.0 (lock 6.19.3) — ORM and migrations
- PostgreSQL — pgvector/pgvector:pg16 image — persistence
- zod — ^3.24.2 (lock 3.25.76) — request validation
- iron-session — ^8.0.4 (lock 8.0.4) — encrypted cookie session `epa_session`
- bcryptjs — ^3.0.2 (lock 3.0.3) — password hashing
- @langchain/langgraph — ^0.2.62 (lock 0.2.74) — narrative graph
- @aws-sdk/client-bedrock-runtime — ^3.758.0 (lock 3.1190.0) — Bedrock narrative provider
- vitest — ^3.0.8 (lock 3.2.7) — tests
- @testing-library/react — ^16.2.0 (lock 16.3.3), @testing-library/jest-dom — ^6.6.3 (lock 6.9.1), jsdom — ^26.0.0 (lock 26.1.0), @vitejs/plugin-react — ^4.3.4 (lock 4.7.0) — component tests
- eslint — ^9.22.0 (lock 9.39.5), eslint-config-next — ^15.1.0 (lock 15.5.29) — linting

### Test Coverage
- **Test Directories**: colocated beside sources under src/ (src/app, src/components, src/lib, src/middleware.test.ts) and src/test/
- **Test Frameworks**: Vitest 3, Testing Library React, jest-dom, jsdom for `*.component.test.tsx` and `*.ui.test.tsx`; Node environment otherwise
- **Coverage Config**: absent. vitest.config.ts defines no coverage provider or thresholds.
- **Test Files**: 38 test files. Tests mock Prisma, sessions, Bedrock/Gemini, and email. src/lib/data-model.test.ts checks migration and schema text. No end-to-end or live-database test configuration was found.

### Code Quality Indicators
- **Linting**: `npm run lint` runs `next lint`; eslint and eslint-config-next are dev dependencies. No ESLint configuration file is present at the repository root. No Prettier dependency or configuration file is present. No linter suppression comments were found.
- **CI/CD**: no project CI pipeline files were found. No `.github/` directory exists. Delivery is local: Docker Compose, `npm run dev`, `npm run build`.
- **Documentation**: README.md describes the POC, stack, quick start, demo roles, and scripts. Inline comments cite internal contract labels (C3–C10, BR, NFR). No OpenAPI document exists. Structured JSON logging is in src/lib/logger.ts.

### Technical Debt Signals
- No TODO, FIXME, or HACK comments were found in src/.
- src/app/api/users/route.ts returns every other user's id and email to any authenticated user through `listUsersExcept`, and no UI caller was found.
- Registration maps a duplicate email to a generic problem response (`Registration Failed`), while src/app/register/page.tsx checks `body.error === "EMAIL_TAKEN"`, so the duplicate-email message is not shown.
- Login, registration, and organization relationship POST handlers call `req.json()` without catching malformed JSON, unlike task POST and PATCH.
- src/lib/auth/oidc.ts reads the email and subject from the ID token payload without verifying the token signature when userinfo does not supply them.
- src/lib/gemini/narrative.ts places the Gemini API key in the request URL query string.
- src/lib/email/smtp.ts implements SMTP without STARTTLS or implicit TLS and reads one response chunk per command.
- src/lib/reminders/service.ts checks for an existing daily email run and records the run after sending, without a uniqueness constraint, so concurrent digest invocations can send duplicates. Its failure log writes directly to `console.error` and comments that it is a placeholder.
- src/lib/org/service.ts treats every create failure as a duplicate relationship.
- The pgvector extension is enabled in the schema and initial migration, and no table uses a vector column.
- Response field `bedrockError` and LangGraph node name `bedrock` remain even though Gemini is the default narrative provider.
- Role stored in the session cookie can differ from the database role until the next sign-in; admin authorization reads the database role, while the admin page checks the session role.
- Primary navigation shows the Admin link only on the admin page, which passes `showAdminNav`.
- Task mutation UI ignores unsuccessful mutation responses and reloads the list.
- Summary pages render the parsed response even when the summary request fails.
- globals.css is about 745 lines and holds all application styling.
- Session role values are `employee`, `manager`, and `pilot_admin`; README says roles are changed directly in Postgres.

## Handoff Summary
- **Intent-relevant finding**: No resource or skill forecaster code exists in this workspace's application. Searches of src/ and prisma/ for forecast, forecaster, skill matcher, headcount, and persona found no matches, and README.md does not mention forecasting. The application is the Employee Productivity Assistant (`package.json` name `employee-productivity-assistant`) with pages for tasks, summaries, login, registration, and pilot administration. Integration can reuse the App Router structure under src/app, the shell navigation in src/components/shell/PrimaryNav.tsx (Tasks, Daily summary, Weekly summary, conditional Admin), iron-session authentication in src/lib/session.ts, role authorization in src/lib/authorize.ts, the Prisma schema in prisma/schema.prisma, and the narrative provider selection in src/lib/bedrock/langgraph.ts. Existing roles are `employee`, `manager`, and `pilot_admin`.
- **Risks / follow-up**: Preserve session checks in middleware and route handlers, the manager read-only rule for reportees, problem+json errors, and existing Vitest coverage. New forecast entities need Prisma models and a migration. Forecaster personas named by the intent (Project Managers, Management, Admins) do not map one-to-one to the stored roles. The existing shared code knowledge base is partial and dated 2025-12-15; this full rescan replaces it when published. The external Project Forecaster folder was outside the scan.
