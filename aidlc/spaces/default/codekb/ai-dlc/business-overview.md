# Business Overview

## Purpose

The **Employee Productivity Assistant** (`employee-productivity-assistant` npm package) is a proof-of-concept web application that helps employees track work tasks, see overdue and pending reminders, receive email digests of pending work, and view daily or weekly productivity summaries with optional AI-generated narrative text.

The home page labels the system explicitly as a POC (`src/app/page.tsx`).

## Domain Concepts

| Concept | Description |
|--------|-------------|
| **User** | Employee account with email and password; owns tasks and reminder history |
| **Task** | Title, optional due date, status (`pending` / `completed`), completion timestamp |
| **Reminder (in-app)** | Derived view of pending tasks, flagged overdue when due date is before start of today (UTC) |
| **Reminder (email)** | Batch digest of pending task titles sent per user; runs recorded in `reminder_runs` |
| **Summary** | Daily or weekly rollup of completed vs pending tasks, overdue count, plus optional Bedrock narrative |

## Key User Journeys

1. **Onboarding**: Register (`/register`) or sign in (`/login`); session established via encrypted cookie.
2. **Task management** (`/tasks`): Create tasks with optional due dates; complete or delete; view in-app reminder banner.
3. **Multi-user demo view**: `UserPicker` lets a signed-in user switch `userId` to view or manage another user's tasks (POC behavior, not production RBAC).
4. **Summaries**: Daily (`/summaries/daily`) and weekly (`/summaries/weekly`) pages call summary APIs; show counts and AI narrative with graceful degradation if Bedrock fails.
5. **Operations**: `GET /api/health` checks database connectivity; `POST /api/reminders/digest` manually triggers email digest for all users.

## Business Rules (as implemented)

- Overdue pending tasks: `due_date` strictly before start of today in UTC (`src/lib/dates.ts`).
- Daily summary window: current UTC calendar day; weekly window: Monday–Sunday UTC.
- Completed tasks count toward a summary only if `completed_at` falls inside the window.
- Registration requires password minimum length 8; login accepts any non-empty password string in schema (min 1).
- Email digest skips users with zero pending tasks.

## Stakeholder Value (POC → product)

The codebase already demonstrates the core value loop—capture work, surface urgency, summarize progress, and augment with generative AI. Productization should preserve this loop while replacing demo shortcuts (cross-user access, mock email, manual digest trigger) with enterprise-ready controls.