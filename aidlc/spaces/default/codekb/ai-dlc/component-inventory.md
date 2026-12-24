# Component Inventory

## Web Application Pages

Location: `src/app/layout.tsx` and `src/app/**/page.tsx`.

Responsibilities: Render the home page, login, registration, tasks, daily summary, weekly summary, and admin screens. Client pages call the JSON API with `fetch`.

Depends on: Shell UI, Task UI Components, and the HTTP API.

## HTTP API Routes

Location: `src/app/api/**/route.ts`.

Responsibilities: Expose authentication, tasks, reminders, summaries, organization, users, digest, and health endpoints.

Depends on: Session and Authorization and the matching domain modules.

## API Middleware

Location: `src/middleware.ts`.

Responsibilities: Require the presence of the `epa_session` cookie on protected `/api` paths.

Depends on: Next.js request and response APIs.

## Shell UI

Location: `src/components/shell/`.

Responsibilities: Shared authenticated and unauthenticated chrome, primary navigation, brand mark, skip link, and sign-out action.

Depends on: React and Next.js links. A test forbids shell modules from importing domain services.

## Task UI Components

Location: `src/components/TaskList.tsx`, `src/components/ReminderBanner.tsx`, `src/components/UserPicker.tsx`.

Responsibilities: Render task rows, the pending-task reminder banner, and the subject picker.

Depends on: React. The tasks page supplies data and callbacks.

## Session and Authorization

Location: `src/lib/session.ts`, `src/lib/authorize.ts`, `src/lib/api/auth.ts`, `src/lib/api/problem.ts`.

Responsibilities: Encrypted sessions, role and relationship authorization, and problem-details responses.

Depends on: `iron-session`, Data Store, and Next.js responses.

## Authentication

Location: `src/lib/auth/`.

Responsibilities: Password registration and verification, login lockout, OIDC exchange, and SSO user resolution.

Depends on: `bcryptjs`, Data Store, and the OIDC provider.

## Tasks

Location: `src/lib/tasks/`.

Responsibilities: Task persistence, overdue mapping, subject authorization, and mutation checks.

Depends on: Data Store, Session and Authorization, and date helpers.

## Reminders

Location: `src/lib/reminders/`.

Responsibilities: In-app reminder projection and the daily email digest.

Depends on: Tasks, Email, and Data Store.

## Summaries

Location: `src/lib/summaries/`.

Responsibilities: Daily and weekly aggregation and narrative attachment.

Depends on: Tasks and Narrative Providers.

## Narrative Providers

Location: `src/lib/bedrock/langgraph.ts`, `src/lib/gemini/narrative.ts`.

Responsibilities: Generate a short work-summary narrative through Gemini or Bedrock.

Depends on: LangGraph, the Bedrock SDK, Gemini HTTPS, and logging.

## Email

Location: `src/lib/email/`.

Responsibilities: Deliver digest mail over SMTP, or log a mock digest when SMTP is not configured.

Depends on: Node `net` and logging.

## Organization

Location: `src/lib/org/service.ts`.

Responsibilities: List, assign, and remove manager-reportee links, and list a manager's reportees.

Depends on: Data Store.

## Digest Jobs

Location: `src/lib/jobs/`.

Responsibilities: Validate `X-Job-Token` and start the daily digest.

Depends on: Reminders and Node crypto.

## Data Store

Location: `prisma/schema.prisma`, `prisma/migrations/`, `src/lib/db.ts`.

Responsibilities: Persist users, tasks, manager-reportee links, and reminder runs in PostgreSQL.

Depends on: Prisma and `DATABASE_URL`.

## Shared Infrastructure

Location: `src/lib/dates.ts`, `src/lib/logger.ts`.

Responsibilities: UTC date windows and structured JSON logging.

Depends on: the JavaScript runtime.

## Test Harness

Location: `src/test/` and colocated test files.

Responsibilities: Vitest setup and mocked Prisma helpers.

Depends on: Vitest and Testing Library.

## Build Configuration

Location: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `docker-compose.yml`.

Responsibilities: Scripts, TypeScript, Next.js, test runtime, and local PostgreSQL.

Depends on: npm and Docker Compose.
