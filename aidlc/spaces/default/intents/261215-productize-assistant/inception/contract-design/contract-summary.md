# Contract Summary

**Upstream:** `unit-of-work.md` (unit-of-work), `unit-of-work-dependency.md` (unit-of-work-dependency), `components.md` (components), `requirements.md` (requirements).

**Decisions:** Hybrid integration [Q1 C] · Browser + secured digest job [Q2 A] · Foundation owns `authorize` [Q3 A] · Digest worker → reminders via typed library [Q4 A] · Additive-only versioning [Q5 A] · RFC 7807 on HTTP edge + Result types in modules [Q6 C].

## Contracts table

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---------------|----------|-----------|-------|
| C1 | u2-foundation | External: browser (WebApp) | Sync HTTP REST (OpenAPI) | u2-foundation |
| C2 | u3-tasks | External: browser | Sync HTTP REST (OpenAPI) | u3-tasks |
| C3 | u4-reminders | External: browser | Sync HTTP REST (OpenAPI) | u4-reminders |
| C4 | u6-summaries | External: browser | Sync HTTP REST (OpenAPI) | u6-summaries |
| C5 | u7-ops | External: operators / load balancer | Sync HTTP REST (OpenAPI) | u7-ops |
| C6 | u5-digest-worker | External: scheduler (cron) | Sync HTTP REST (OpenAPI) privileged job | u5-digest-worker |
| C7 | u2-foundation | u3-tasks, u4-reminders, u6-summaries | Shared TypeScript module (`authorize`) | u2-foundation |
| C8 | u3-tasks | u4-reminders, u6-summaries | Shared TypeScript module (task queries) | u3-tasks |
| C9 | u4-reminders | u5-digest-worker | Shared TypeScript module (`runDailyDigest`) | u4-reminders |
| C10 | u1-app-shell | u2–u6 feature UIs | Shared UI composition (layout/theme slots) | u1-app-shell |

## Per-contract specs

### C1 — Auth & org (browser ↔ u2-foundation)

```yaml
openapi: 3.0.3
info:
  title: Foundation Auth & Org API
  version: "0.1.0"
paths:
  /api/auth/register:
    post:
      summary: Register local account
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email: { type: string, format: email }
                password: { type: string, minLength: 8 }
      responses:
        "200": { description: Session established }
        "422": { $ref: "#/components/responses/Problem" }
  /api/auth/login:
    post:
      summary: Local login with lockout
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email: { type: string, format: email }
                password: { type: string }
      responses:
        "200": { description: Session established }
        "401": { $ref: "#/components/responses/Problem" }
        "429": { $ref: "#/components/responses/Problem" }
  /api/auth/sso/start:
    get:
      summary: Begin SSO redirect
      responses:
        "302": { description: Redirect to IdP }
  /api/auth/sso/callback:
    get:
      summary: SSO callback; link same email to one User
      responses:
        "302": { description: Redirect into app }
        "401": { $ref: "#/components/responses/Problem" }
  /api/auth/logout:
    post:
      summary: End session
      responses:
        "204": { description: Logged out }
  /api/org/relationships:
    get:
      summary: List manager↔reportee links (pilot admin)
      responses:
        "200":
          description: Relationship list
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    id: { type: string }
                    managerId: { type: string }
                    reporteeId: { type: string }
        "401": { $ref: "#/components/responses/Problem" }
        "403": { $ref: "#/components/responses/Problem" }
    post:
      summary: Assign reportee to manager
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [managerId, reporteeId]
              properties:
                managerId: { type: string }
                reporteeId: { type: string }
      responses:
        "201": { description: Created }
        "403": { $ref: "#/components/responses/Problem" }
  /api/org/relationships/{id}:
    delete:
      summary: Remove relationship
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      responses:
        "204": { description: Removed }
        "403": { $ref: "#/components/responses/Problem" }
  /api/org/reportees:
    get:
      summary: Reportees for current manager (picker)
      responses:
        "200":
          description: Reportee list (may be empty)
        "401": { $ref: "#/components/responses/Problem" }
components:
  responses:
    Problem:
      description: RFC 7807 problem details
      content:
        application/problem+json:
          schema:
            type: object
            required: [type, title, status]
            properties:
              type: { type: string, format: uri }
              title: { type: string }
              status: { type: integer }
              detail: { type: string }
              instance: { type: string }
```

### C2 — Tasks (browser ↔ u3-tasks)

```yaml
openapi: 3.0.3
info:
  title: Tasks API
  version: "0.1.0"
paths:
  /api/tasks:
    get:
      summary: List tasks for authorized subject (self or reportee via query)
      parameters:
        - name: subjectUserId
          in: query
          required: false
          schema: { type: string }
          description: Target user; omitted = session user. AccessControl enforced.
      responses:
        "200":
          description: Task list
          content:
            application/json:
              schema:
                type: array
                items: { $ref: "#/components/schemas/Task" }
        "401": { $ref: "#/components/responses/Problem" }
        "403": { $ref: "#/components/responses/Problem" }
    post:
      summary: Create task for session user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [title]
              properties:
                title: { type: string }
                dueDate: { type: string, format: date, nullable: true }
      responses:
        "201":
          description: Created
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Task" }
        "401": { $ref: "#/components/responses/Problem" }
        "422": { $ref: "#/components/responses/Problem" }
  /api/tasks/{id}:
    patch:
      summary: Edit title/dueDate (owner only)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                title: { type: string }
                dueDate: { type: string, format: date, nullable: true }
      responses:
        "200": { description: Updated }
        "403": { $ref: "#/components/responses/Problem" }
        "404": { $ref: "#/components/responses/Problem" }
    delete:
      summary: Delete task (owner only)
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      responses:
        "204": { description: Deleted }
        "403": { $ref: "#/components/responses/Problem" }
  /api/tasks/{id}/complete:
    post:
      summary: Mark completed
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      responses:
        "200": { description: Completed }
        "403": { $ref: "#/components/responses/Problem" }
components:
  schemas:
    Task:
      type: object
      required: [id, userId, title, status]
      properties:
        id: { type: string }
        userId: { type: string }
        title: { type: string }
        dueDate: { type: string, format: date, nullable: true }
        status: { type: string, enum: [pending, completed] }
        completedAt: { type: string, format: date-time, nullable: true }
        overdue: { type: boolean }
  responses:
    Problem:
      description: RFC 7807 problem details
      content:
        application/problem+json:
          schema:
            type: object
            required: [type, title, status]
            properties:
              type: { type: string }
              title: { type: string }
              status: { type: integer }
              detail: { type: string }
```

### C3 — In-app reminders (browser ↔ u4-reminders)

```yaml
openapi: 3.0.3
info:
  title: Reminders API
  version: "0.1.0"
paths:
  /api/reminders:
    get:
      summary: Pending/overdue reminder projection for authorized subject
      parameters:
        - name: subjectUserId
          in: query
          required: false
          schema: { type: string }
      responses:
        "200":
          description: Reminder payload (empty list ⇒ no banner)
          content:
            application/json:
              schema:
                type: object
                properties:
                  items:
                    type: array
                    items:
                      type: object
                      properties:
                        taskId: { type: string }
                        title: { type: string }
                        overdue: { type: boolean }
        "401": { $ref: "#/components/responses/Problem" }
        "403": { $ref: "#/components/responses/Problem" }
components:
  responses:
    Problem:
      description: RFC 7807
      content:
        application/problem+json:
          schema:
            type: object
            required: [type, title, status]
            properties:
              type: { type: string }
              title: { type: string }
              status: { type: integer }
              detail: { type: string }
```

### C4 — Summaries (browser ↔ u6-summaries)

```yaml
openapi: 3.0.3
info:
  title: Summaries API
  version: "0.1.0"
paths:
  /api/summaries/daily:
    get:
      summary: Daily summary for authorized subject
      parameters:
        - name: subjectUserId
          in: query
          required: false
          schema: { type: string }
      responses:
        "200":
          description: Counts + optional narrative
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Summary" }
        "401": { $ref: "#/components/responses/Problem" }
        "403": { $ref: "#/components/responses/Problem" }
  /api/summaries/weekly:
    get:
      summary: Weekly summary for authorized subject
      parameters:
        - name: subjectUserId
          in: query
          required: false
          schema: { type: string }
      responses:
        "200":
          description: Counts + optional narrative
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Summary" }
        "401": { $ref: "#/components/responses/Problem" }
        "403": { $ref: "#/components/responses/Problem" }
components:
  schemas:
    Summary:
      type: object
      required: [completedCount, pendingCount, overdueCount]
      properties:
        completedCount: { type: integer }
        pendingCount: { type: integer }
        overdueCount: { type: integer }
        narrative: { type: string, nullable: true }
        bedrockError: { type: boolean }
  responses:
    Problem:
      description: RFC 7807
      content:
        application/problem+json:
          schema:
            type: object
            required: [type, title, status]
            properties:
              type: { type: string }
              title: { type: string }
              status: { type: integer }
              detail: { type: string }
```

### C5 — Health (operators ↔ u7-ops)

```yaml
openapi: 3.0.3
info:
  title: Ops Health API
  version: "0.1.0"
paths:
  /api/health:
    get:
      summary: Liveness / readiness with DB flag
      responses:
        "200":
          description: Health JSON
          content:
            application/json:
              schema:
                type: object
                required: [status, database]
                properties:
                  status: { type: string, enum: [ok, degraded] }
                  database: { type: boolean }
```

### C6 — Digest job (scheduler ↔ u5-digest-worker)

Thin HTTP edge for cron; handler calls C9 library. Not callable with end-user session alone.

```yaml
openapi: 3.0.3
info:
  title: Digest Job API
  version: "0.1.0"
paths:
  /api/jobs/digest:
    post:
      summary: Run daily digests (privileged)
      security:
        - JobToken: []
      responses:
        "202":
          description: Job accepted / completed summary
          content:
            application/json:
              schema:
                type: object
                properties:
                  sent: { type: integer }
                  skipped: { type: integer }
        "401": { $ref: "#/components/responses/Problem" }
        "403": { $ref: "#/components/responses/Problem" }
components:
  securitySchemes:
    JobToken:
      type: apiKey
      in: header
      name: X-Job-Token
      description: Service credential from env; not an end-user session
  responses:
    Problem:
      description: RFC 7807
      content:
        application/problem+json:
          schema:
            type: object
            required: [type, title, status]
            properties:
              type: { type: string }
              title: { type: string }
              status: { type: integer }
              detail: { type: string }
```

### C7 — Authorize port (u2-foundation → feature Units)

```yaml
shared-schema: authorize-port
version: "0.1.0"
owner: u2-foundation
consumers: [u3-tasks, u4-reminders, u6-summaries]
exports:
  - name: authorize
    signature: >
      authorize(input: { actorUserId: string; targetUserId: string; action: "read" | "mutate" | "admin" })
      => Result<{ allowed: true } | { allowed: false; reason: "unauthenticated" | "forbidden" }, never>
    rules: >
      Self always allowed for read/mutate on own data. Manager read allowed for reportees.
      Mutate of another user's tasks denied. admin required for OrgHierarchy mutations.
failure:
  mapping: Feature HTTP layers map allowed:false to 401/403 problem+json
```

### C8 — Task query port (u3-tasks → reminders/summaries)

```yaml
shared-schema: task-query-port
version: "0.1.0"
owner: u3-tasks
consumers: [u4-reminders, u6-summaries]
exports:
  - name: listTasksForUser
    signature: "listTasksForUser(userId: string) => Result<Task[], Error>"
  - name: listPendingOverdue
    signature: "listPendingOverdue(userId: string) => Result<Task[], Error>"
notes: >
  Callers must authorize via C7 before invoking. No direct Prisma shared-DB bypass.
```

### C9 — Digest run port (u4-reminders → u5-digest-worker)

```yaml
shared-schema: digest-run-port
version: "0.1.0"
owner: u4-reminders
consumers: [u5-digest-worker]
exports:
  - name: runDailyDigest
    signature: >
      runDailyDigest(ctx: { triggeredAt: string /* ISO */; jobId?: string })
      => Result<{ sent: number; skipped: number }, DigestError>
    behaviour: >
      For each user with pending tasks, send one email and record ReminderRun.
      Zero pending ⇒ skip user (no email). Idempotency best-effort by job day UTC.
failure:
  retry: Transient email failures may retry with backoff inside u4; permanent failures logged structured
```

### C10 — App shell composition (u1-app-shell → feature UIs)

```yaml
shared-schema: app-shell-slots
version: "0.1.0"
owner: u1-app-shell
consumers: [u2-foundation, u3-tasks, u4-reminders, u6-summaries]
exports:
  - name: AppShell
    kind: react-layout
    slots: [headerNav, viewingPicker, main]
    tokens: [bg, surface, text, muted, accent, border, warn, danger, ok]
notes: Feature pages compose inside AppShell; no domain entities owned by shell.
```

## Contract ownership rules

1. **Owner** column Unit publishes and versions the spec; consumers depend on the published shape.  
2. **Additive-only this release** — new optional fields OK; consumers ignore unknown fields; breaking changes land in the same PR as all in-repo consumers.  
3. **HTTP edge** uses `application/problem+json` (RFC 7807) for 4xx/5xx.  
4. **Module ports** return Result / typed errors; HTTP adapters map them to problem details.  
5. **No open userId override** — C2/C3/C4 require C7 before serving another user’s data.  
6. **Digest privilege** — C6 requires job token; end-user sessions receive 403.

## Open questions

| Contract | Question | Blocks |
|----------|----------|--------|
| C1 SSO | Exact IdP paths (Cognito Hosted UI vs generic OIDC discovery) | u2-foundation Functional Design |
| C6 | Prefer HTTP job vs CLI-only entry in ops runbook | u5-digest-worker + Delivery Planning |
| C7 admin action | Final enum for pilot-admin vs manager role names | u2-foundation |
