# Requirements Analysis

## Intent analysis

Build a small AI-powered employee productivity assistant as a learning POC for AWS AI-DLC. The product slice focuses on pending tasks, deadlines, reminders, and daily/weekly work summaries for authenticated users, including a way for a lead to view another user's tasks. Meeting summarisation and a proactive prioritisation agent are out of scope for this version. Upstream intent: `ideation/intent-capture/intent-statement.md`.

## Functional requirements

### FR1 — Task management

The system shall let an authenticated user manage their pending tasks in the application UI.

- **FR1.1** The user shall create a task with at least a title and optional due date.
- **FR1.2** The user shall edit, complete, and delete their own tasks.
- **FR1.3** The user shall see their tasks in a list that surfaces pending and overdue items.

### FR2 — Reminders

The system shall remind users about pending activities both in the app and by email digest.

- **FR2.1** When the user opens the app, they shall see in-app reminders for pending/due tasks.
- **FR2.2** The system shall send a simple scheduled email/digest reminder for pending activities.

### FR3 — Work summaries

The system shall generate daily and weekly work summaries for the user.

- **FR3.1** A summary shall include completed tasks, still-pending tasks, and an overdue count for the period.
- **FR3.2** A summary shall include a short AI-written narrative produced via AWS Bedrock (orchestrated with LangGraph as applicable).

### FR4 — Multi-user visibility

The system shall support viewing another user's tasks with the same feature set as for the signed-in employee.

- **FR4.1** An authenticated user shall toggle to view another user's tasks (and related summaries/reminders views as implemented for self).
- **FR4.2** Access to another user's tasks shall require a valid local account identity (no anonymous multi-user access).

### FR5 — Authentication

The system shall authenticate users with simple local email and password accounts.

- **FR5.1** A user shall register and sign in with email and password.
- **FR5.2** Task and reminder data shall be associated with the authenticated user.

## Non-functional requirements

### NFR1 — Deployability and operability

The POC shall support a single-environment deploy with a simple health check and structured application logs.

### NFR2 — Data persistence

Task and reminder data shall be stored in PostgreSQL.

### NFR3 — Technology constraints

The implementation stack shall be Next.js, Node.js, PostgreSQL, pgvector, LangGraph, and AWS Bedrock.

## Constraints

- Workflow plan is `poc` (light ceremony; learning-focused).
- Production-grade multi-tenant org rollout and full AWS production hardening are not required in this version.
- No formal performance SLO beyond the operability bar in NFR1.

## Assumptions

- Email digest delivery may use a development-friendly mail path (e.g. Ethereal/Mailhog or a configured SMTP) for the POC.
- "Toggle to view another user's tasks" assumes at least two seeded or registered accounts in the environment.
- pgvector is available for future retrieval features even if the first slice's AI narrative uses Bedrock without heavy RAG.

## Out of scope

- Proactive prioritisation agent that suggests what employees should prioritise.
- Meeting summarisation and action-item extraction from meetings.
- Production-grade auth hardening, multi-tenant org isolation, and full AWS production hardening.

## Open questions

- None blocking for Code Generation; seed data and SMTP choice can be decided during implementation.
