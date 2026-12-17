# Domain Design — Component Catalogue

**Upstream:** `requirements.md` (requirements), `stories.md` (stories), codekb `architecture.md` (architecture) and `component-inventory.md` (component-inventory), plus `team-practices.md` (team-practices).

Answers: product building blocks (Q1-B); AccessControl owns authz (Q2-A); OrgHierarchy owns manager↔reportee (Q3-A); single IdentityAuth for local+SSO (Q4-A); digest job inside ReminderDigest (Q5-A); WebApp in catalogue (Q6-A). Maps POC inventory into these blocks; deployment topology deferred to Units Generation.

```yaml
components:
  - name: IdentityAuth
    summary: Local register/login with lockout, SSO sign-in, session binding, and same-email identity linking.
    behaviour: >
      Registers users with password ≥8; verifies credentials; enforces 5 failures / 15 min lockout;
      requires SESSION_SECRET (fail closed); completes OIDC/SSO and links same email to one User;
      issues iron-session (or equivalent) with authenticated userId. Does not authorize cross-user
      data access — that is AccessControl.
    responsibilities:
      - Own User credential and SSO-link lifecycle
      - Own session create/destroy for authenticated identity
      - Enforce local password policy and lockout
    depends_on: []
    dependents:
      - component: OrgHierarchy
        interaction: Resolves users when creating manager↔reportee links
      - component: AccessControl
        interaction: Reads actor identity and role flags for policy
      - component: WebApp
        interaction: Auth screens and session cookie flows
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Persist User and credential/lockout fields
      - name: OIDC IdP (Cognito or enterprise OIDC)
        kind: third-party-api
        purpose: SSO authentication
    entities:
      - name: User
        identifier: id
        attributes: [id, email, passwordHash, role, ssoSubject, failedLoginCount, lockedUntil, createdAt]
        references: []

  - name: OrgHierarchy
    summary: Pilot org chart — who reports to which manager.
    behaviour: >
      Assigns and removes manager↔reportee links for pilot admin; same rules whether seeded or
      UI-assigned. Does not decide task visibility — AccessControl evaluates links.
    responsibilities:
      - Own ManagerReportee relationship lifecycle
      - List reportees for a manager (empty state when none)
    depends_on:
      - component: IdentityAuth
        interaction: Manager and reportee must be existing Users
        style: sync
    dependents:
      - component: AccessControl
        interaction: Reads relationships for allow/deny
      - component: WebApp
        interaction: Pilot admin assign UI
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Persist ManagerReportee rows
    entities:
      - name: ManagerReportee
        identifier: id
        attributes: [id, managerId, reporteeId, createdAt]
        references:
          - entity: User
            owned_by: IdentityAuth
            relationship: each link has one manager User and one reportee User

  - name: AccessControl
    summary: Authorizes self vs manager→reportee vs peer denial for user-scoped work.
    behaviour: >
      Given actor and target userId, allows self; allows manager view of reportees' tasks/
      reminders/summaries (view per FR4.1 / US5.1); denies peers and non-reportees (403).
      No open userId override. Pilot-admin capability for OrgHierarchy mutations is checked here
      or via role on User. Pure policy — owns no relationship rows.
    responsibilities:
      - Decide allow/deny for user-scoped Task/Reminder/Summary access
      - Enforce authenticated identity required for user-scoped data
    depends_on:
      - component: IdentityAuth
        interaction: Actor session identity and role
        style: sync
      - component: OrgHierarchy
        interaction: Manager↔reportee membership
        style: sync
    dependents:
      - component: TaskManagement
        interaction: Authorize list/mutate target user
      - component: ReminderDigest
        interaction: Authorize in-app reminder scope; secure digest job runner role
      - component: WorkSummary
        interaction: Authorize summary subject user
    external_dependencies: []
    entities: []

  - name: TaskManagement
    summary: Create, list, edit, complete, and delete a user's tasks with pending/overdue surfacing.
    behaviour: >
      CRUD on Task for authorized subject; overdue = pending with due date before start of today UTC;
      never returns another user's tasks without AccessControl allow. Replaces POC open userId switcher.
    responsibilities:
      - Own Task entity lifecycle
      - Pending/overdue query semantics for list and consumers
    depends_on:
      - component: AccessControl
        interaction: Authorize actor vs task owner
        style: sync
    dependents:
      - component: ReminderDigest
        interaction: Load pending/overdue for reminders and digests
      - component: WorkSummary
        interaction: Load tasks for daily/weekly windows
      - component: WebApp
        interaction: Tasks UI including inline edit
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Persist Task rows
    entities:
      - name: Task
        identifier: id
        attributes: [id, userId, title, dueDate, status, completedAt, createdAt, updatedAt]
        references:
          - entity: User
            owned_by: IdentityAuth
            relationship: each Task belongs to one owning User

  - name: ReminderDigest
    summary: In-app reminders and daily scheduled email digests with secured job entrypoint.
    behaviour: >
      Builds in-app reminder set for authorized subject; runs daily digest at 09:00 UTC for users
      with pending tasks; sends real email (not console-only); records ReminderRun; rejects
      non-privileged callers of the job endpoint (no blast email).
    responsibilities:
      - In-app reminder projection
      - Scheduled digest send + ReminderRun audit
      - Secured digest job entrypoint
    depends_on:
      - component: AccessControl
        interaction: Scope in-app views; authorize job runner
        style: sync
      - component: TaskManagement
        interaction: Pending/overdue task titles for reminders and digests
        style: sync
    dependents:
      - component: WebApp
        interaction: Reminder banner on tasks experience
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Persist ReminderRun rows
      - name: Email SMTP or managed mail API
        kind: third-party-api
        purpose: Deliver digest emails
    entities:
      - name: ReminderRun
        identifier: id
        attributes: [id, userId, ranAt, channel, status, detail]
        references:
          - entity: User
            owned_by: IdentityAuth
            relationship: each run is for one User

  - name: WorkSummary
    summary: Daily and weekly work summaries with Bedrock narrative and structured fallback.
    behaviour: >
      Aggregates completed/pending/overdue counts for period for authorized subject; invokes
      Bedrock via LangGraph for short narrative; on Bedrock failure returns counts with
      omitted narrative / error banner (no hard fail).
    responsibilities:
      - Period aggregation for daily/weekly windows
      - AI narrative with graceful degradation
    depends_on:
      - component: AccessControl
        interaction: Authorize summary subject
        style: sync
      - component: TaskManagement
        interaction: Source task data for windows
        style: sync
    dependents:
      - component: WebApp
        interaction: Summary screens
    external_dependencies:
      - name: AWS Bedrock
        kind: third-party-api
        purpose: LLM narrative generation
      - name: PostgreSQL
        kind: database
        purpose: Read tasks via TaskManagement / shared DB
    entities: []

  - name: OpsFoundation
    summary: Health check and structured application logging for pilot operability.
    behaviour: >
      GET /api/health returns overall status and DB connectivity flag; structured JSON logs with
      level and error message (request id when available); no business entities.
    responsibilities:
      - Health endpoint
      - Structured logging conventions used by other components
    depends_on: []
    dependents:
      - component: WebApp
        interaction: Optional ops/status surfacing; operators call health directly
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Connectivity probe for health
    entities: []

  - name: WebApp
    summary: Next.js App Router UI for auth, tasks, summaries, and pilot admin assign.
    behaviour: >
      Renders light-enterprise screens per refined mockups (inline task edit, header reportee
      picker, WCAG 2.1 AA); calls domain components via Route Handlers; holds no domain entities.
    responsibilities:
      - Presentation and client interaction flows
      - Map UI actions to IdentityAuth / Task / Reminder / Summary / OrgHierarchy APIs
    depends_on:
      - component: IdentityAuth
        interaction: Register, login, SSO, session
        style: sync
      - component: OrgHierarchy
        interaction: Pilot admin relationship assign
        style: sync
      - component: TaskManagement
        interaction: Task list CRUD and edit
        style: sync
      - component: ReminderDigest
        interaction: In-app reminder banner data
        style: sync
      - component: WorkSummary
        interaction: Daily/weekly summary views
        style: sync
      - component: OpsFoundation
        interaction: Shared logging; health for operators
        style: sync
    dependents: []
    external_dependencies: []
    entities: []
```

## Component Diagram

```mermaid
flowchart LR
  WebApp --> IdentityAuth
  WebApp --> OrgHierarchy
  WebApp --> TaskManagement
  WebApp --> ReminderDigest
  WebApp --> WorkSummary
  WebApp --> OpsFoundation
  OrgHierarchy --> IdentityAuth
  AccessControl --> IdentityAuth
  AccessControl --> OrgHierarchy
  TaskManagement --> AccessControl
  ReminderDigest --> AccessControl
  ReminderDigest --> TaskManagement
  WorkSummary --> AccessControl
  WorkSummary --> TaskManagement
```

*Text fallback:* WebApp calls IdentityAuth, OrgHierarchy, TaskManagement, ReminderDigest, WorkSummary, and OpsFoundation. AccessControl reads IdentityAuth and OrgHierarchy. TaskManagement, ReminderDigest, and WorkSummary call AccessControl; ReminderDigest and WorkSummary also call TaskManagement.

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|-----------|---------|------------|------------|----------------|
| IdentityAuth | Local+SSO identity and session | — | OrgHierarchy, AccessControl, WebApp | User |
| OrgHierarchy | Manager↔reportee links | IdentityAuth | AccessControl, WebApp | ManagerReportee |
| AccessControl | Self/manager/peer authz | IdentityAuth, OrgHierarchy | TaskManagement, ReminderDigest, WorkSummary | — |
| TaskManagement | Task CRUD + overdue | AccessControl | ReminderDigest, WorkSummary, WebApp | Task |
| ReminderDigest | In-app + scheduled digests | AccessControl, TaskManagement | WebApp | ReminderRun |
| WorkSummary | Daily/weekly + Bedrock | AccessControl, TaskManagement | WebApp | — |
| OpsFoundation | Health + structured logs | — | WebApp | — |
| WebApp | Product UI | IdentityAuth, OrgHierarchy, TaskManagement, ReminderDigest, WorkSummary, OpsFoundation | — | — |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|--------|------------------|------------|------------|------------|
| User | IdentityAuth | id | id, email, passwordHash, role, ssoSubject, failedLoginCount, lockedUntil, createdAt | — |
| ManagerReportee | OrgHierarchy | id | id, managerId, reporteeId, createdAt | User (IdentityAuth) |
| Task | TaskManagement | id | id, userId, title, dueDate, status, completedAt, createdAt, updatedAt | User (IdentityAuth) |
| ReminderRun | ReminderDigest | id | id, userId, ranAt, channel, status, detail | User (IdentityAuth) |

## External Dependencies

| Component | Dependency | Kind | Purpose |
|-----------|------------|------|---------|
| IdentityAuth | PostgreSQL | database | Persist users |
| IdentityAuth | OIDC IdP (Cognito or enterprise OIDC) | third-party-api | SSO |
| OrgHierarchy | PostgreSQL | database | Persist relationships |
| TaskManagement | PostgreSQL | database | Persist tasks |
| ReminderDigest | PostgreSQL | database | Persist ReminderRun |
| ReminderDigest | Email SMTP or managed mail API | third-party-api | Digests |
| WorkSummary | AWS Bedrock | third-party-api | Narrative |
| WorkSummary | PostgreSQL | database | Task reads via stack |
| OpsFoundation | PostgreSQL | database | Health probe |

## Rationale

| Component | Why separate |
|-----------|--------------|
| IdentityAuth | Distinct lifecycle (credentials, SSO link, session) and change rate from task/RBAC data |
| OrgHierarchy | Org chart changes independently of auth policy; seeded vs UI assign share one owner |
| AccessControl | Single place for FR4 rules so Task/Reminder/Summary cannot diverge; no entity ownership smell |
| TaskManagement | Clear data ownership for Task; POC Task Repository maps here |
| ReminderDigest | Reminder + digest + job security share one cadence and ReminderRun audit trail |
| WorkSummary | AI narrative concern and Bedrock failure mode isolated from CRUD |
| OpsFoundation | Cross-cutting operability without polluting domain entities |
| WebApp | Presentation flows from mockups; no domain entities — still catalogue row per Q6 |

### Alternatives Rejected

- **Extend POC names only / Minimal AccessControl delta (Q1 A/C):** Rejected — productization needs explicit SSO, RBAC, and org ownership; named product blocks reduce “God Auth/Task” growth.
- **Authz inside each service or middleware-only (Q2 B/C):** Rejected — duplicate FR4 rules and POC-style open overrides; middleware-only leaves domain callable without checks.
- **Relationships on User or inside AccessControl (Q3 B/C):** Rejected — conflates identity/policy with org chart; harder pilot admin assign story.
- **Split SsoBridge or IdP-first binder (Q4 B/C):** Rejected — same-email link and one session model fit a single IdentityAuth; IdP-first undercuts required local auth.
- **Separate DigestScheduler or middleware-only job (Q5 B/C):** Rejected — over-split for one cron; middleware-only leaves digest ownership unclear.
- **UI not in catalogue (Q6 B):** Rejected — team chose WebApp as a first-class building block for mockup-backed flows.
