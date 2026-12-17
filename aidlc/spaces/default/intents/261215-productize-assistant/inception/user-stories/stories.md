# User Stories

**Prioritization:** MoSCoW (Must unless noted).  
**Pilot defaults (Q3):** password ≥8; 5 failed logins / 15 min lockout per account; digest daily 09:00 UTC; Bedrock fail → counts + no narrative / error banner; same email SSO↔local **links** one identity.

## Epic: Authentication

### US1.1 — Register with local email/password  
**Priority:** Must | **Persona:** P1 | **Traces:** FR5.1, FR5.3, NFR4

As an employee, I want to register with email and password, so that I can use the assistant securely.

**Acceptance criteria**
- **AC1.1.1** Given I am on register, When I submit a new email and password of at least 8 characters, Then my account is created and I am signed in with a secure session (SESSION_SECRET required; no insecure fallback).
- **AC1.1.2** Given I submit a password shorter than 8 characters, When I register, Then I see a validation error and no account is created.
- **AC1.1.3** Given an email already exists, When I register again, Then registration is rejected without revealing other users’ data beyond a generic failure.

### US1.2 — Sign in with local password (with lockout)  
**Priority:** Must | **Persona:** P1 | **Traces:** FR5.1, NFR4

As an employee, I want to sign in with email and password, so that I can access my work.

**Acceptance criteria**
- **AC1.2.1** Given a valid account, When I enter correct credentials, Then I receive an authenticated session.
- **AC1.2.2** Given five consecutive failed attempts for the same account within 15 minutes, When I try again, Then sign-in is rejected until the lockout window ends.
- **AC1.2.3** Given I am not signed in, When I call a user-scoped API, Then I receive 401.

### US1.3 — Sign in with SSO  
**Priority:** Must | **Persona:** P1 | **Traces:** FR5.2, FR5.3

As an employee, I want to sign in with SSO, so that I can use my company identity.

**Acceptance criteria**
- **AC1.3.1** Given SSO is configured, When I complete the IdP login, Then I am signed in as the linked application user.
- **AC1.3.2** Given I already have a local account with the same email, When I SSO successfully, Then I am linked to that same user (one identity) and see my existing tasks.
- **AC1.3.3** Given SSO fails or is cancelled, When I return to the app, Then I am not signed in and see a clear error or login options.

## Epic: Tasks

### US2.1 — Create and list tasks (pending/overdue)  
**Priority:** Must | **Persona:** P1 | **Traces:** FR1.1, FR1.3

As an employee, I want to create tasks and see pending and overdue items, so that I know what needs attention.

**Acceptance criteria**
- **AC2.1.1** Given I am signed in, When I create a task with a title (optional due date), Then it appears in my list as pending.
- **AC2.1.2** Given a pending task with due date before start of today (UTC), When I view my list, Then it is marked overdue.
- **AC2.1.3** Given I have no tasks, When I open the list, Then I see an empty state (not an error).

### US2.2 — Edit, complete, and delete my tasks  
**Priority:** Must | **Persona:** P1 | **Traces:** FR1.2

As an employee, I want to edit title/due date, complete, and delete my tasks, so that my list stays accurate.

**Acceptance criteria**
- **AC2.2.1** Given my pending task, When I change title or due date and save, Then the list shows the updated values.
- **AC2.2.2** Given my pending task, When I complete it, Then status is completed and completed_at is set.
- **AC2.2.3** Given my task, When I delete it, Then it no longer appears in my list or APIs.

## Epic: Reminders & digests

### US3.1 — In-app reminders  
**Priority:** Must | **Persona:** P1 | **Traces:** FR2.1

As an employee, I want in-app reminders for pending/due work when I open the app, so that I act before deadlines slip.

**Acceptance criteria**
- **AC3.1.1** Given I have pending or overdue tasks, When I open the tasks experience, Then I see an in-app reminder for those items.
- **AC3.1.2** Given I have no pending tasks, When I open the app, Then no reminder banner is shown.

### US3.2 — Scheduled email digest  
**Priority:** Must | **Persona:** P1 | **Traces:** FR2.2, NFR4

As an employee, I want a daily scheduled email digest of pending tasks, so that I am reminded even when I am not in the app.

**Acceptance criteria**
- **AC3.2.1** Given I have at least one pending task, When the daily job runs at 09:00 UTC, Then I receive one digest listing pending titles.
- **AC3.2.2** Given I have zero pending tasks, When the job runs, Then no digest email is sent to me.
- **AC3.2.3** Given I am a normal employee (not a privileged job runner), When I call the digest job endpoint, Then I am forbidden (no blast email to all users).

## Epic: Summaries

### US4.1 — Daily and weekly summaries with AI narrative  
**Priority:** Must | **Persona:** P1 | **Traces:** FR3.1, FR3.2

As an employee, I want daily and weekly summaries with an AI narrative, so that I can see what I finished and what remains.

**Acceptance criteria**
- **AC4.1.1** Given I have activity in the window, When I open daily or weekly summary, Then I see completed count, pending count, and overdue count for that window.
- **AC4.1.2** Given Bedrock succeeds, When I view the summary, Then a short narrative is shown.
- **AC4.1.3** Given Bedrock fails, When I view the summary, Then counts/lists still appear and narrative is omitted or replaced by a fixed error banner (page does not hard-fail).

## Epic: Manager visibility

### US5.1 — Manager views reportee tasks  
**Priority:** Must | **Persona:** P2 | **Traces:** FR4.1, FR4.3

As a manager, I want to view my reportees’ tasks and related summaries/reminders views, so that I can support them.

**Acceptance criteria**
- **AC5.1.1** Given I am a manager with at least one reportee, When I select that reportee, Then I see their tasks (and related summary/reminder views as for self).
- **AC5.1.2** Given I am a manager with zero reportees, When I open the picker, Then I see an empty state (not other employees).
- **AC5.1.3** Given I am signed in as manager, When I access a non-reportee’s tasks via API, Then I receive 403.

### US5.2 — Peer cannot access others’ tasks  
**Priority:** Must | **Persona:** P1 | **Traces:** FR4.2, FR4.3

As an employee, I want peers blocked from my tasks, so that my work stays private.

**Acceptance criteria**
- **AC5.2.1** Given I am not a manager of user B, When I request B’s tasks, Then I receive 403 and no task data.
- **AC5.2.2** Given the productized build, When I am a non-manager, Then I cannot select arbitrary non-reportees in the UI.

## Epic: Pilot admin

### US6.1 — Assign manager–reportee relationships  
**Priority:** Must | **Persona:** P3 | **Traces:** FR4.1, FR4.2

As a pilot admin, I want to assign who reports to which manager, so that RBAC matches the pilot org chart.

**Acceptance criteria**
- **AC6.1.1** Given I am a pilot admin, When I assign user A as reportee of manager M, Then M can view A’s tasks and peers cannot.
- **AC6.1.2** Given an assignment is removed, When M tries to view A again, Then access is denied.
- **AC6.1.3** Given relationships are seeded instead of UI for a cohort, When authz is evaluated, Then the same rules apply.

## Epic: Foundation ops

### US7.1 — Health and structured logs  
**Priority:** Must | **Persona:** P3 | **Traces:** NFR1, NFR4, NFR5

As a pilot operator, I want health and structured logs, so that I can run a single-environment pilot safely.

**Acceptance criteria**
- **AC7.1.1** Given the app is running, When I call GET /api/health, Then I get JSON including overall status and a database connectivity flag.
- **AC7.1.2** Given a request fails at an integration boundary, When logs are written, Then they are structured (JSON) with level and error message (request id when available).
- **AC7.1.3** Given SESSION_SECRET is missing, When auth flows run, Then the system fails closed rather than using an insecure default.

## Won’t have (this release)

- Meeting summarisation — out of requirements scope  
- Proactive prioritisation agent — out of requirements scope  
