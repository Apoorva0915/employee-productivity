# Component Inventory

## Auth Service

- **Location**: `src/lib/auth/service.ts`
- **Responsibilities**: Email normalization; bcrypt register/verify; duplicate email detection
- **Dependencies**: `prisma`, `bcryptjs`
- **Consumers**: `POST /api/auth/login`, `POST /api/auth/register`

## Task Repository

- **Location**: `src/lib/tasks/repository.ts`
- **Responsibilities**: Task CRUD scoped by user; overdue/pending queries; list other users for picker
- **Dependencies**: `prisma`, `src/lib/dates.ts`
- **Consumers**: Task API routes, Reminder Service

## Reminder Service

- **Location**: `src/lib/reminders/service.ts`
- **Responsibilities**: In-app reminder list with overdue flags; batch email digest with `reminder_runs` audit rows
- **Dependencies**: Task Repository, Email Service, `prisma`
- **Consumers**: Reminder API routes

## Summary Service

- **Location**: `src/lib/summaries/service.ts`
- **Responsibilities**: Daily/weekly task aggregation; Bedrock narrative with graceful failure
- **Dependencies**: `prisma`, `src/lib/dates.ts`, Bedrock LangGraph Integration
- **Consumers**: Summary API routes, summary pages (via API)

## Email Service

- **Location**: `src/lib/email/service.ts`
- **Responsibilities**: Plain-text digest emails; mock log path; injectable sender for tests
- **Dependencies**: `src/lib/logger.ts`
- **Consumers**: Reminder Service

## Bedrock LangGraph Integration

- **Location**: `src/lib/bedrock/langgraph.ts`
- **Responsibilities**: Build prompt from counts; invoke Claude on Bedrock via single-node LangGraph; test hook `setBedrockInvoker`
- **Dependencies**: `@aws-sdk/client-bedrock-runtime`, `@langchain/langgraph`, logger
- **Consumers**: Summary Service

## Session Management

- **Location**: `src/lib/session.ts`
- **Responsibilities**: iron-session options, `getSession`, cookie name `epa_session`
- **Dependencies**: `iron-session`, Next `cookies()`
- **Consumers**: Auth API routes, `requireSession`

## Database Client

- **Location**: `src/lib/db.ts`
- **Responsibilities**: PrismaClient singleton with dev global caching
- **Dependencies**: `@prisma/client`
- **Consumers**: All services touching data, health route

## API Auth Middleware

- **Location**: `src/lib/api/auth.ts`
- **Responsibilities**: `requireSession` helper returning user or 401 JSON
- **Dependencies**: Session Management
- **Consumers**: Protected API routes

## REST API Routes

- **Location**: `src/app/api/**/route.ts`
- **Responsibilities**: HTTP mapping, Zod validation, status codes
- **Dependencies**: Services, repositories, auth middleware
- **Consumers**: React UI pages (fetch), external HTTP clients

## React UI Pages

- **Location**: `src/app/**/page.tsx` (excluding API)
- **Responsibilities**: Auth forms, task workspace, summary views, marketing home
- **Dependencies**: Components, fetch to REST APIs, shared `dates` on client
- **Consumers**: End users (browser)

## React UI Components

- **Location**: `src/components/TaskList.tsx`, `ReminderBanner.tsx`, `UserPicker.tsx`
- **Responsibilities**: Present tasks, reminders, user switcher; emit callbacks for complete/delete
- **Dependencies**: React only (props-driven)
- **Consumers**: Tasks page

## Date Utilities

- **Location**: `src/lib/dates.ts`
- **Responsibilities**: UTC day/week windows; overdue predicate
- **Dependencies**: none
- **Consumers**: Task Repository, Summary Service, Tasks page (client)

## Logger

- **Location**: `src/lib/logger.ts`
- **Responsibilities**: JSON structured logs to console
- **Dependencies**: none
- **Consumers**: Auth routes, digest route, Email Service, Bedrock integration