# Contract Summary

**Upstream:** `unit-of-work.md`, `unit-of-work-dependency.md`, `components.md`, and `requirements.md`.

The forecaster is delivered inside the existing Employee Productivity Assistant. The browser uses the existing session cookie `epa_session` and same-origin JSON routes under `/api/forecaster`. Units call one another through in-process TypeScript functions. Existing productivity routes stay as they are. [Q1] [Q2]

## Contracts table

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | u1-access-personas | External: browser | Sync HTTP JSON (OpenAPI) | u1-access-personas |
| C2 | u2-projects-baseline | External: browser | Sync HTTP JSON (OpenAPI) | u2-projects-baseline |
| C3 | u3-monthly-forecast | External: browser | Sync HTTP JSON (OpenAPI) | u3-monthly-forecast |
| C4 | u4-tracker-report | External: browser | Sync HTTP JSON (OpenAPI) | u4-tracker-report |
| C5 | u5-matcher-advisor | External: browser | Sync HTTP JSON (OpenAPI) | u5-matcher-advisor |
| C6 | u1-access-personas | u2-projects-baseline, u3-monthly-forecast, u4-tracker-report, u5-matcher-advisor | In-process TypeScript module | u1-access-personas |
| C7 | u2-projects-baseline | u3-monthly-forecast, u4-tracker-report, u5-matcher-advisor | In-process TypeScript module | u2-projects-baseline |
| C8 | u3-monthly-forecast | u4-tracker-report, u5-matcher-advisor | In-process TypeScript module | u3-monthly-forecast |
| C9 | u5-matcher-advisor | u4-tracker-report | In-process TypeScript module | u5-matcher-advisor |
| C10 | u1-access-personas | u2-projects-baseline, u3-monthly-forecast, u4-tracker-report, u5-matcher-advisor | In-process contribution slots | u1-access-personas |
| C11 | u2-projects-baseline | u3-monthly-forecast | In-process contribution slots | u2-projects-baseline |
| C12 | u5-matcher-advisor | External: Google Gemini | Existing Gemini narrative client | u5-matcher-advisor |
| C13 | u1-access-personas | u2-projects-baseline, u3-monthly-forecast, u4-tracker-report, u5-matcher-advisor | Shared UI components | u1-access-personas |

## Shared conventions

- Every forecaster JSON route requires the existing session. The browser does not send a separate forecaster credential.
- JSON request and response bodies use `application/json`. Errors use `application/problem+json` with `type`, `title`, `status`, and optional `detail`.
- Identifiers are strings. Months are `YYYY-MM`. Timestamps are ISO 8601.
- Roles are `TL`, `DEV`, `QA`, `BA`, and `SM`. Reasons are `NEW_PROJECT` and `EXISTING_ACCOUNT`.
- Forecast version status is `DRAFT` or `FINAL`. Month display status is `SUBMITTED`, `DRAFT_ONLY`, or `NOT_STARTED`.
- A month with a submitted version stays `SUBMITTED` while a revision draft exists.
- Consumers ignore unknown response fields.
- Failed writes are not retried automatically. A read may be retried by the user with Retry.
- Every unit checks access on the server before it reads or writes. Every unit keeps existing productivity features working and applies schema changes with Prisma migrations. Every unit's screens are keyboard-operable and work in current desktop Chrome, Edge, Firefox, and Safari. [Q6]

```yaml
openapi: 3.0.3
info:
  title: Forecaster shared errors
  version: "1.0.0"
components:
  securitySchemes:
    epaSession:
      type: apiKey
      in: cookie
      name: epa_session
  schemas:
    Problem:
      type: object
      required: [type, title, status]
      properties:
        type: { type: string, default: about:blank }
        title: { type: string }
        status: { type: integer }
        detail: { type: string }
        instance: { type: string }
    Role:
      type: string
      enum: [TL, DEV, QA, BA, SM]
    Reason:
      type: string
      enum: [NEW_PROJECT, EXISTING_ACCOUNT]
    Month:
      type: string
      pattern: '^\d{4}-\d{2}$'
    Persona:
      type: string
      enum: [PROJECT_MANAGER, MANAGEMENT, SYSTEM_ADMIN, NONE]
    MonthStatus:
      type: string
      enum: [SUBMITTED, DRAFT_ONLY, NOT_STARTED]
    MatcherLabel:
      type: string
      enum: [REDEPLOY, RESKILL, HIRE, UNCLASSIFIED]
  responses:
    BadRequest:
      description: Invalid input. Nothing from that write is stored.
      content:
        application/problem+json:
          schema: { $ref: "#/components/schemas/Problem" }
    Unauthorized:
      description: No valid session. No project or forecast data.
      content:
        application/problem+json:
          schema: { $ref: "#/components/schemas/Problem" }
    Forbidden:
      description: The signed-in user may not perform this action. No protected data.
      content:
        application/problem+json:
          schema: { $ref: "#/components/schemas/Problem" }
    NotFound:
      description: The named record does not exist for a caller who is allowed to ask.
      content:
        application/problem+json:
          schema: { $ref: "#/components/schemas/Problem" }
    Conflict:
      description: The draft changed after the caller loaded it, or the action conflicts with current state.
      content:
        application/problem+json:
          schema: { $ref: "#/components/schemas/Problem" }
    TooManyRequests:
      description: Advisor run limit reached.
      content:
        application/problem+json:
          schema: { $ref: "#/components/schemas/Problem" }
    Unavailable:
      description: The store or Gemini could not complete the request.
      content:
        application/problem+json:
          schema: { $ref: "#/components/schemas/Problem" }
```

| Status | When |
|---|---|
| 400 | Invalid input, including personal data in month note, skills, or editable advisor draft, a release that would make projected headcount negative, and a write outside the forecast window |
| 401 | Unauthenticated |
| 403 | Forbidden. A Project Manager requesting another Project Manager's project receives 403 and no project data |
| 404 | The named record does not exist and the caller is otherwise allowed to ask |
| 409 | Stale draft, or a conflicting current state |
| 429 | More than 5 advisor runs in 10 minutes |
| 503 | Database failure, or advisor draft unavailable |

Existing productivity routes keep their current validation status. Forecaster routes use 400 for invalid input. [Q5]

## Per-contract specs

### C1 — Access, personas, ownership, and audit (browser ↔ u1-access-personas)

The existing sign-in remains `POST /api/auth/login`. After a successful sign-in, the existing login result includes `landingPath` from access. A Project Manager lands on Projects, Management on Org report, System Admin on Users & roles, and a user with no forecaster persona on Tasks. An allowed internal return path is used when the user may open it. An external return address is ignored.

```yaml
openapi: 3.0.3
info:
  title: Forecaster access API
  version: "1.0.0"
security:
  - epaSession: []
paths:
  /api/forecaster/access:
    get:
      summary: Signed-in persona, allowed forecaster links, and forecast window
      responses:
        "200":
          description: Access context for the shared header and forecaster pages
          content:
            application/json:
              schema: { $ref: "#/components/schemas/AccessContext" }
        "401": { $ref: "#/components/responses/Unauthorized" }
  /api/forecaster/users:
    get:
      summary: List users for Users & roles. System Admin only.
      responses:
        "200":
          description: Users with persona and owned projects
          content:
            application/json:
              schema:
                type: object
                required: [users]
                properties:
                  users:
                    type: array
                    items: { $ref: "#/components/schemas/UserAdminRow" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
  /api/forecaster/users/{userId}/persona:
    put:
      summary: Save persona. System Admin only.
      parameters:
        - name: userId
          in: path
          required: true
          schema: { type: string }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [persona]
              properties:
                persona: { type: string, enum: [NONE, PROJECT_MANAGER, MANAGEMENT] }
      responses:
        "200":
          description: Persona saved. The existing employee, manager, or pilot_admin role is unchanged.
          content:
            application/json:
              schema: { $ref: "#/components/schemas/UserAdminRow" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "409": { $ref: "#/components/responses/Conflict" }
  /api/forecaster/projects/{projectId}/ownership:
    put:
      summary: Reassign project ownership to another Project Manager. System Admin only.
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [ownerUserId]
              properties:
                ownerUserId: { type: string }
      responses:
        "200":
          description: Ownership reassigned and audited
          content:
            application/json:
              schema:
                type: object
                required: [projectId, ownerUserId]
                properties:
                  projectId: { type: string }
                  ownerUserId: { type: string }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "409": { $ref: "#/components/responses/Conflict" }
  /api/forecaster/audit:
    get:
      summary: Audit trail, newest first. System Admin only.
      parameters:
        - name: projectId
          in: query
          schema: { type: string }
        - name: from
          in: query
          schema: { type: string, format: date-time }
        - name: to
          in: query
          schema: { type: string, format: date-time }
      responses:
        "200":
          description: Authorized audit entries
          content:
            application/json:
              schema:
                type: object
                required: [entries]
                properties:
                  entries:
                    type: array
                    items: { $ref: "#/components/schemas/AuditEntry" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
  /api/forecaster/ai-log:
    get:
      summary: Advisor AI log. System Admin only. Entries come from u5-matcher-advisor.
      responses:
        "200":
          description: Authorized AI log entries
          content:
            application/json:
              schema:
                type: object
                required: [entries]
                properties:
                  entries:
                    type: array
                    items: { $ref: "#/components/schemas/AiLogEntry" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
components:
  schemas:
    AccessContext:
      type: object
      required: [user, persona, homePath, links, forecastWindow]
      properties:
        user:
          type: object
          required: [id, email, displayName, role]
          properties:
            id: { type: string }
            email: { type: string }
            displayName: { type: string, description: Stored display name, or the part of the email before @ }
            role: { type: string, enum: [employee, manager, pilot_admin] }
        persona: { $ref: "#/components/schemas/Persona" }
        homePath: { type: string }
        links:
          type: array
          items:
            type: object
            required: [id, label, href]
            properties:
              id: { type: string }
              label: { type: string }
              href: { type: string }
              count: { type: integer, nullable: true, description: Submission tracker count of projects not yet submitted }
        forecastWindow:
          type: object
          required: [months, timeZone]
          properties:
            timeZone: { type: string, enum: [Asia/Kolkata] }
            months:
              type: array
              minItems: 3
              maxItems: 3
              items: { $ref: "#/components/schemas/Month" }
    UserAdminRow:
      type: object
      required: [id, email, displayName, role, persona, personaFixed, ownedProjects, canReassign]
      properties:
        id: { type: string }
        email: { type: string }
        displayName: { type: string }
        role: { type: string, enum: [employee, manager, pilot_admin] }
        persona: { $ref: "#/components/schemas/Persona" }
        personaFixed: { type: boolean, description: True for pilot_admin, who stays System Admin }
        ownedProjects:
          type: array
          items:
            type: object
            required: [id, name]
            properties:
              id: { type: string }
              name: { type: string }
        canReassign: { type: boolean, description: False when no other Project Manager exists }
    AuditEntry:
      type: object
      required: [id, at, actorUserId, action]
      properties:
        id: { type: string }
        at: { type: string, format: date-time }
        actorUserId: { type: string }
        action:
          type: string
          enum: [ROW_ADD, ROW_EDIT, ROW_REMOVE, NOTE_SAVE, SUBMIT, REVISE, PERSONA_CHANGE, OWNERSHIP_REASSIGN]
        projectId: { type: string, nullable: true }
        month: { allOf: [{ $ref: "#/components/schemas/Month" }], nullable: true }
        line: { type: string, nullable: true }
        before: { nullable: true }
        after: { nullable: true }
    AiLogEntry:
      type: object
      required: [id, at, userId, model, decision]
      properties:
        id: { type: string }
        at: { type: string, format: date-time }
        userId: { type: string }
        model: { type: string }
        prompt: { type: string }
        output: { type: string, nullable: true }
        editedDraft:
          nullable: true
          type: object
          properties:
            summary: { type: string }
            recommendations: { type: array, items: { type: string } }
            trainingOutline: { type: array, items: { type: string } }
        decision:
          type: string
          enum: [PENDING_REVIEW, ACCEPTED, ACCEPTED_WITH_EDITS, REJECTED, UNAVAILABLE]
```

Rules:
- `PUT /api/forecaster/users/{userId}/persona` is the Save persona action. It cannot assign Project Manager or Management to a pilot_admin. A Project Manager who still owns projects cannot change persona; that refusal is 409.
- Reassignment is refused with 409 when the target is not another Project Manager, and the Reassign action is unavailable when no other Project Manager exists.
- The audit-trail read is authorized before it is returned.
- Access computes the forecast window: the next three calendar months after the current month in Asia/Kolkata.

### C2 — Projects and baseline (browser ↔ u2-projects-baseline)

```yaml
openapi: 3.0.3
info:
  title: Forecaster projects API
  version: "1.0.0"
security:
  - epaSession: []
paths:
  /api/forecaster/projects:
    get:
      summary: Projects the caller may view
      responses:
        "200":
          description: Visible active projects
          content:
            application/json:
              schema:
                type: object
                required: [projects]
                properties:
                  projects:
                    type: array
                    items: { $ref: "#/components/schemas/ProjectSummary" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
  /api/forecaster/projects/{projectId}:
    get:
      summary: One project and its baseline
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
      responses:
        "200":
          description: Project baseline
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ProjectBaseline" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "404": { $ref: "#/components/responses/NotFound" }
  /api/forecaster/technologies:
    get:
      summary: Seeded technologies and skill suggestions
      parameters:
        - name: projectId
          in: query
          schema: { type: string }
          description: When present, Used on this project limits choices to that project's baseline technologies
      responses:
        "200":
          description: Technology catalog
          content:
            application/json:
              schema:
                type: object
                required: [technologies]
                properties:
                  technologies:
                    type: array
                    items: { $ref: "#/components/schemas/Technology" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
components:
  schemas:
    ProjectSummary:
      type: object
      required: [id, name, account, owner, baselineByRole, technologies, months, updatedAt]
      properties:
        id: { type: string }
        name: { type: string }
        account: { type: string }
        owner:
          type: object
          required: [userId, displayName]
          properties:
            userId: { type: string }
            displayName: { type: string }
        baselineByRole: { $ref: "#/components/schemas/RoleCounts" }
        technologies:
          type: array
          items: { type: string }
        months:
          type: array
          items:
            type: object
            required: [month, status]
            properties:
              month: { $ref: "#/components/schemas/Month" }
              status: { $ref: "#/components/schemas/MonthStatus" }
        updatedAt: { type: string, format: date-time }
    ProjectBaseline:
      allOf:
        - $ref: "#/components/schemas/ProjectSummary"
        - type: object
          required: [baseline]
          properties:
            baseline:
              type: array
              items:
                type: object
                required: [technologyId, technology, skills, headcount]
                properties:
                  technologyId: { type: string }
                  technology: { type: string }
                  skills: { type: array, items: { type: string } }
                  headcount: { $ref: "#/components/schemas/RoleCounts" }
    RoleCounts:
      type: object
      required: [TL, DEV, QA, BA, SM]
      properties:
        TL: { type: integer, minimum: 0 }
        DEV: { type: integer, minimum: 0 }
        QA: { type: integer, minimum: 0 }
        BA: { type: integer, minimum: 0 }
        SM: { type: integer, minimum: 0 }
    Technology:
      type: object
      required: [id, name, skillSuggestions]
      properties:
        id: { type: string }
        name: { type: string }
        skillSuggestions: { type: array, items: { type: string } }
```

There is no create-project route and no baseline-edit route. The Phoenix QA baseline technology is Manual Testing. Month status on Projects and Project baseline is supplied by u3-monthly-forecast through C11.

### C3 — Monthly forecast (browser ↔ u3-monthly-forecast)

```yaml
openapi: 3.0.3
info:
  title: Forecaster monthly forecast API
  version: "1.0.0"
security:
  - epaSession: []
paths:
  /api/forecaster/projects/{projectId}/forecast/{month}:
    get:
      summary: Open a project-month. A revision draft is opened when one exists.
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
        - name: month
          in: path
          required: true
          schema: { $ref: "#/components/schemas/Month" }
      responses:
        "200":
          description: Forecast month
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ForecastMonth" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "404": { $ref: "#/components/responses/NotFound" }
  /api/forecaster/projects/{projectId}/forecast/{month}/rows:
    post:
      summary: Add one or more draft rows
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
        - name: month
          in: path
          required: true
          schema: { $ref: "#/components/schemas/Month" }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [revision, rows]
              properties:
                revision: { type: integer, minimum: 0 }
                rows:
                  type: array
                  minItems: 1
                  items: { $ref: "#/components/schemas/ForecastRowInput" }
      responses:
        "200":
          description: Draft saved with the new rows
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ForecastMonth" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "409": { $ref: "#/components/responses/Conflict" }
  /api/forecaster/projects/{projectId}/forecast/{month}/rows/{rowId}:
    put:
      summary: Edit a draft row
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
        - name: month
          in: path
          required: true
          schema: { $ref: "#/components/schemas/Month" }
        - name: rowId
          in: path
          required: true
          schema: { type: string }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [revision, row]
              properties:
                revision: { type: integer, minimum: 0 }
                row: { $ref: "#/components/schemas/ForecastRowInput" }
      responses:
        "200":
          description: Draft row updated
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ForecastMonth" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "409": { $ref: "#/components/responses/Conflict" }
    delete:
      summary: Remove a draft row
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
        - name: month
          in: path
          required: true
          schema: { $ref: "#/components/schemas/Month" }
        - name: rowId
          in: path
          required: true
          schema: { type: string }
        - name: revision
          in: query
          required: true
          schema: { type: integer, minimum: 0 }
      responses:
        "200":
          description: Draft row removed
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ForecastMonth" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "409": { $ref: "#/components/responses/Conflict" }
  /api/forecaster/projects/{projectId}/forecast/{month}/draft:
    put:
      summary: Save the month note on the draft
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
        - name: month
          in: path
          required: true
          schema: { $ref: "#/components/schemas/Month" }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [revision, note]
              properties:
                revision: { type: integer, minimum: 0 }
                note: { type: string, maxLength: 280 }
      responses:
        "200":
          description: Draft note saved
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ForecastMonth" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "409": { $ref: "#/components/responses/Conflict" }
  /api/forecaster/projects/{projectId}/forecast/{month}/submit:
    post:
      summary: Submit the draft. A zero-row submit means no change.
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
        - name: month
          in: path
          required: true
          schema: { $ref: "#/components/schemas/Month" }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [revision]
              properties:
                revision: { type: integer, minimum: 0 }
                note: { type: string, maxLength: 280 }
      responses:
        "200":
          description: The draft is now the latest submitted version
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ForecastMonth" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "409": { $ref: "#/components/responses/Conflict" }
  /api/forecaster/projects/{projectId}/forecast/{month}/revise:
    post:
      summary: Copy the latest submitted version into one new draft
      parameters:
        - name: projectId
          in: path
          required: true
          schema: { type: string }
        - name: month
          in: path
          required: true
          schema: { $ref: "#/components/schemas/Month" }
      responses:
        "200":
          description: Revision draft
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ForecastMonth" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "409": { $ref: "#/components/responses/Conflict" }
components:
  schemas:
    ForecastRowInput:
      type: object
      required: [role, technologyId, change, probability, reason]
      properties:
        role: { $ref: "#/components/schemas/Role" }
        technologyId: { type: string }
        skills: { type: string, maxLength: 500 }
        change: { type: integer, not: { enum: [0] } }
        probability: { type: integer, minimum: 0, maximum: 100, description: Required. A new row has no default probability. }
        reason: { $ref: "#/components/schemas/Reason" }
    ForecastRow:
      allOf:
        - $ref: "#/components/schemas/ForecastRowInput"
        - type: object
          required: [id]
          properties:
            id: { type: string }
    ForecastMonth:
      type: object
      required: [projectId, month, status, editable, revision, version, note, rows, roleTotals]
      properties:
        projectId: { type: string }
        month: { $ref: "#/components/schemas/Month" }
        status: { $ref: "#/components/schemas/MonthStatus" }
        editable: { type: boolean }
        revision: { type: integer, minimum: 0 }
        version: { type: integer, minimum: 1 }
        versionStatus: { type: string, enum: [DRAFT, FINAL] }
        note: { type: string, maxLength: 280 }
        rows:
          type: array
          items: { $ref: "#/components/schemas/ForecastRow" }
        roleTotals:
          type: array
          items:
            type: object
            required: [role, current, change, after]
            properties:
              role: { $ref: "#/components/schemas/Role" }
              current: { type: integer }
              change: { type: integer }
              after: { type: integer }
```

Rules:
- `revision` is the concurrency token. A later save based on an older revision returns 409 and keeps the saved draft.
- A month outside the forecast window can be read and cannot be written.
- A release that would make projected headcount for that role and technology negative is refused. Projected headcount is baseline plus the net of the latest submitted earlier months in the window plus the draft's own rows. A later submitted month for that role and technology that would go below zero is also refused.
- An email address or a run of 10 digits in the month note or skills is refused.
- A submitted version is never changed. Submitting the same draft twice does not create a second submitted version.
- After equals baseline plus the net change of earlier submitted months inside the forecast window plus this month's change.
- Each forecast change and its audit entry succeed or fail together.

### C4 — Tracker and org report (browser ↔ u4-tracker-report)

```yaml
openapi: 3.0.3
info:
  title: Forecaster tracker and report API
  version: "1.0.0"
security:
  - epaSession: []
paths:
  /api/forecaster/tracker:
    get:
      summary: Submission tracker. Management and System Admin only.
      responses:
        "200":
          description: Tracker
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Tracker" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
  /api/forecaster/report:
    get:
      summary: Org report. Management and System Admin only.
      parameters:
        - name: view
          in: query
          schema: { type: string, enum: [MONTHLY, CONSOLIDATED], default: MONTHLY }
        - name: month
          in: query
          schema: { $ref: "#/components/schemas/Month" }
        - name: role
          in: query
          schema: { $ref: "#/components/schemas/Role" }
        - name: technologyId
          in: query
          schema: { type: string }
        - name: projectId
          in: query
          schema: { type: string }
      responses:
        "200":
          description: Org report. Returns in under 2 seconds for 95 percent of requests at about 50 projects by 3 months by about 10 rows.
          content:
            application/json:
              schema: { $ref: "#/components/schemas/OrgReport" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
  /api/forecaster/report.csv:
    get:
      summary: CSV of every on-screen report section for the same filters
      parameters:
        - name: view
          in: query
          schema: { type: string, enum: [MONTHLY, CONSOLIDATED], default: MONTHLY }
        - name: month
          in: query
          schema: { $ref: "#/components/schemas/Month" }
        - name: role
          in: query
          schema: { $ref: "#/components/schemas/Role" }
        - name: technologyId
          in: query
          schema: { type: string }
        - name: projectId
          in: query
          schema: { type: string }
      responses:
        "200":
          description: CSV. Available when the report is empty.
          content:
            text/csv:
              schema: { type: string }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
components:
  schemas:
    Tracker:
      type: object
      required: [months, projects]
      properties:
        months:
          type: array
          items:
            type: object
            required: [month, notSubmitted, total]
            properties:
              month: { $ref: "#/components/schemas/Month" }
              notSubmitted: { type: integer, minimum: 0 }
              total: { type: integer, minimum: 0 }
        projects:
          type: array
          items:
            type: object
            required: [projectId, name, months]
            properties:
              projectId: { type: string }
              name: { type: string }
              months:
                type: array
                items:
                  type: object
                  required: [month, status]
                  properties:
                    month: { $ref: "#/components/schemas/Month" }
                    status: { $ref: "#/components/schemas/MonthStatus" }
                    submittedVersion: { type: integer, nullable: true }
                    noChange: { type: boolean }
    OrgReport:
      type: object
      required: [view, filters, totals, signal, byRole, byTechnology, monthByMonth, lines]
      properties:
        view: { type: string, enum: [MONTHLY, CONSOLIDATED] }
        filters:
          type: object
          properties:
            month: { $ref: "#/components/schemas/Month" }
            role: { $ref: "#/components/schemas/Role" }
            technologyId: { type: string }
            projectId: { type: string }
        totals: { $ref: "#/components/schemas/ChangeTotals" }
        signal:
          type: object
          required: [REDEPLOY, RESKILL, HIRE, UNCLASSIFIED]
          properties:
            REDEPLOY: { type: integer, minimum: 0 }
            RESKILL: { type: integer, minimum: 0 }
            HIRE: { type: integer, minimum: 0 }
            UNCLASSIFIED: { type: integer, minimum: 0 }
        byRole:
          type: array
          items: { $ref: "#/components/schemas/RoleTotal" }
        byTechnology:
          type: array
          items: { $ref: "#/components/schemas/TechnologyTotal" }
        monthByMonth:
          type: array
          items: { $ref: "#/components/schemas/MonthTotal" }
        lines:
          type: array
          items: { $ref: "#/components/schemas/ReportLine" }
    ChangeTotals:
      type: object
      required: [additions, deletions, net]
      properties:
        additions: { type: integer }
        deletions: { type: integer }
        net: { type: integer }
    RoleTotal:
      allOf:
        - $ref: "#/components/schemas/ChangeTotals"
        - type: object
          required: [role]
          properties:
            role: { $ref: "#/components/schemas/Role" }
    TechnologyTotal:
      allOf:
        - $ref: "#/components/schemas/ChangeTotals"
        - type: object
          required: [technologyId, technology, skills]
          properties:
            technologyId: { type: string }
            technology: { type: string }
            skills: { type: string }
    MonthTotal:
      allOf:
        - $ref: "#/components/schemas/ChangeTotals"
        - type: object
          required: [month]
          properties:
            month: { $ref: "#/components/schemas/Month" }
    ReportLine:
      type: object
      required: [month, projectId, role, technologyId, change]
      properties:
        month: { $ref: "#/components/schemas/Month" }
        projectId: { type: string }
        projectName: { type: string }
        role: { $ref: "#/components/schemas/Role" }
        technologyId: { type: string }
        technology: { type: string }
        skills: { type: string }
        change: { type: integer }
        probability: { type: integer }
        reason: { $ref: "#/components/schemas/Reason" }
```

Rules:
- The org report counts only the latest submitted version of each project-month.
- The hire-versus-reskill signal is the matcher result on all submitted rows, then shown for the filtered demand. Redeploy plus Reskill plus Hire plus Unclassified equals the additions for the same period and filters.
- CSV exports every on-screen report section with the filters currently selected. Formula escaping applies only to text cells. Commas, quotes, and newlines inside values are quoted.
- Clear filters restores Monthly view, the first month of the forecast window, and All.

### C5 — Matcher and advisor (browser ↔ u5-matcher-advisor)

```yaml
openapi: 3.0.3
info:
  title: Forecaster matcher and advisor API
  version: "1.0.0"
security:
  - epaSession: []
paths:
  /api/forecaster/matcher:
    get:
      summary: Deterministic matcher result. Management and System Admin only.
      responses:
        "200":
          description: Matcher result
          content:
            application/json:
              schema: { $ref: "#/components/schemas/MatcherResult" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
  /api/forecaster/advisor/runs:
    post:
      summary: Start an advisor draft. Management and System Admin only.
      responses:
        "200":
          description: Advisor run
          content:
            application/json:
              schema: { $ref: "#/components/schemas/AdvisorRun" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
        "429": { $ref: "#/components/responses/TooManyRequests" }
        "503": { $ref: "#/components/responses/Unavailable" }
  /api/forecaster/advisor/runs/{runId}/decision:
    post:
      summary: Accept, accept with edits, or reject an advisor draft
      parameters:
        - name: runId
          in: path
          required: true
          schema: { type: string }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [decision]
              properties:
                decision: { type: string, enum: [ACCEPTED, ACCEPTED_WITH_EDITS, REJECTED] }
                editedDraft: { $ref: "#/components/schemas/AdvisorDraft" }
      responses:
        "200":
          description: Decision recorded in the AI log. Forecast rows are unchanged.
          content:
            application/json:
              schema: { $ref: "#/components/schemas/AdvisorRun" }
        "400": { $ref: "#/components/responses/BadRequest" }
        "401": { $ref: "#/components/responses/Unauthorized" }
        "403": { $ref: "#/components/responses/Forbidden" }
components:
  schemas:
    MatcherResult:
      type: object
      required: [pairs, leftoverReleases]
      properties:
        pairs:
          type: array
          items: { $ref: "#/components/schemas/MatcherPair" }
        leftoverReleases:
          type: array
          items: { $ref: "#/components/schemas/LeftoverRelease" }
    MatcherPair:
      type: object
      required: [demand, label, quantity]
      properties:
        demand: { $ref: "#/components/schemas/MatcherDemand" }
        label: { $ref: "#/components/schemas/MatcherLabel" }
        quantity: { type: integer, minimum: 1 }
        source: { nullable: true, $ref: "#/components/schemas/MatcherDemand" }
        effortDays: { type: integer, nullable: true }
        difficulty: { type: string, nullable: true, enum: [Low, Medium, High] }
    MatcherDemand:
      type: object
      required: [month, projectId, role, technologyId]
      properties:
        month: { $ref: "#/components/schemas/Month" }
        projectId: { type: string }
        role: { $ref: "#/components/schemas/Role" }
        technologyId: { type: string }
        skills: { type: string }
    LeftoverRelease:
      allOf:
        - $ref: "#/components/schemas/MatcherDemand"
        - type: object
          required: [quantity]
          properties:
            quantity: { type: integer, minimum: 1 }
    AdvisorDraft:
      type: object
      required: [summary, recommendations, trainingOutline]
      properties:
        summary: { type: string }
        recommendations: { type: array, items: { type: string } }
        trainingOutline: { type: array, items: { type: string } }
    AdvisorRun:
      type: object
      required: [id, label, status, draft]
      properties:
        id: { type: string }
        label: { type: string, enum: ["AI-generated · review before use"] }
        status: { type: string, enum: [PENDING_REVIEW, ACCEPTED, ACCEPTED_WITH_EDITS, REJECTED, UNAVAILABLE] }
        draft: { nullable: true, $ref: "#/components/schemas/AdvisorDraft" }
        edited: { type: boolean }
```

Rules:
- The advisor returns unavailable within 30 seconds when Gemini cannot draft. The matcher stays usable.
- Advisor output that is not summary, recommendations, and training outline is rejected and is not shown as a recommendation.
- An edited draft that contains an email address or a run of 10 digits is refused with 400.
- After an edit, Accept is unavailable and only Accept with edits can accept.
- Accepting a draft does not change forecast rows.
- At most 5 advisor runs in 10 minutes for one user.

### C6 — Access decisions (u1-access-personas to every other forecaster unit)

```typescript
export type Persona = "PROJECT_MANAGER" | "MANAGEMENT" | "SYSTEM_ADMIN" | "NONE";

export type ForecasterPage =
  | "projects"
  | "forecast"
  | "tracker"
  | "report"
  | "advisor"
  | "users"
  | "audit";

export type AccessContext = {
  user: { id: string; email: string; displayName: string; role: "employee" | "manager" | "pilot_admin" };
  persona: Persona;
  homePath: string;
  links: Array<{ id: string; label: string; href: string; count?: number | null }>;
  forecastWindow: { timeZone: "Asia/Kolkata"; months: [string, string, string] };
};

export type AccessDecision =
  | { ok: true; context: AccessContext }
  | { ok: false; status: 401 | 403; detail: string };

export function getAccessContext(userId: string): Promise<AccessDecision>;
export function authorizePage(userId: string, page: ForecasterPage): Promise<AccessDecision>;
export function authorizeProject(
  userId: string,
  projectId: string,
  action: "view" | "edit",
): Promise<AccessDecision>;
export function landingPath(userId: string, requestedInternalPath?: string): Promise<string>;
export function forecastWindow(now?: Date): [string, string, string];

export type AuditAction =
  | "ROW_ADD"
  | "ROW_EDIT"
  | "ROW_REMOVE"
  | "NOTE_SAVE"
  | "SUBMIT"
  | "REVISE"
  | "PERSONA_CHANGE"
  | "OWNERSHIP_REASSIGN";

export function appendAudit(
  tx: PrismaTransaction,
  entry: {
    actorUserId: string;
    action: AuditAction;
    projectId?: string | null;
    month?: string | null;
    line?: string | null;
    before?: unknown;
    after?: unknown;
  },
): Promise<void>;
```

Access supplies persona, forecaster links, and the forecast window to the shared header, including on productivity pages. The shell does not call access itself; the page or layout that already loads the signed-in user passes this context in.

`appendAudit` must run inside the same database transaction as the change it records. The caller authorizes the change first. Audit entries cannot be updated or deleted.

### C7 — Projects and technology catalog (u2-projects-baseline to u3, u4, u5)

```typescript
export function listVisibleProjects(userId: string): Promise<ProjectSummary[]>;
export function getProjectBaseline(userId: string, projectId: string): Promise<ProjectBaseline>;
export function listTechnologies(userId: string, projectId?: string): Promise<Technology[]>;
export function listAdjacency(): Promise<
  Array<{ fromTechnologyId: string; toTechnologyId: string; effortDays: number; difficulty: "Low" | "Medium" | "High" }>
>;
export function listOwnedProjects(userId: string): Promise<Array<{ id: string; name: string }>>;
```

`listAdjacency` is an internal read used by the matcher. Project catalog does not write the audit log.

### C8 — Forecast reads (u3-monthly-forecast to u4 and u5)

```typescript
export type SubmittedForecast = {
  projectId: string;
  month: string;
  version: number;
  status: "FINAL";
  note: string;
  rows: Array<{
    id: string;
    role: "TL" | "DEV" | "QA" | "BA" | "SM";
    technologyId: string;
    skills: string;
    change: number;
    probability: number;
    reason: "NEW_PROJECT" | "EXISTING_ACCOUNT";
  }>;
};

export type MonthStatusView = {
  projectId: string;
  month: string;
  status: "SUBMITTED" | "DRAFT_ONLY" | "NOT_STARTED";
  submittedVersion: number | null;
  hasDraft: boolean;
  noChange: boolean;
};

export function listLatestSubmitted(months: string[]): Promise<SubmittedForecast[]>;
export function listMonthStatuses(projectIds: string[], months: string[]): Promise<MonthStatusView[]>;
```

`listLatestSubmitted` returns only the latest submitted version. `listMonthStatuses` can show whether a month has a draft.

### C9 — Skill matcher (u5-matcher-advisor to u4-tracker-report)

```typescript
export type MatcherLabel = "REDEPLOY" | "RESKILL" | "HIRE" | "UNCLASSIFIED";

export function matchSubmittedForecasts(submitted: SubmittedForecast[]): Promise<MatcherResult>;
```

The matcher uses only the latest submitted version. For each demanded person it prefers the same role and same technology (Redeploy), then a directed adjacency pair (Reskill), then any other release of that role (Unclassified), otherwise Hire. Each released person is used once. Releases from any month in the forecast window can cover demand. Skills do not change pairing. Demand is walked in month, project, role, technology, and row-id order.

### C10 — Contribution slots owned by u1-access-personas

Later units register contributions. Access does not import later units.

```typescript
export function registerOwnedProjectsProvider(
  provider: (userId: string) => Promise<Array<{ id: string; name: string }>>,
): void;

export function registerAiLogProvider(
  provider: (actorUserId: string) => Promise<AiLogEntry[]>,
): void;

export function registerNavigationCountProvider(
  provider: (userId: string) => Promise<{ linkId: "tracker"; count: number } | null>,
): void;

export function registerSeedContributor(
  contributor: { unit: string; seed: (tx: PrismaTransaction) => Promise<void> },
): void;

export function registerProjectActivityProvider(
  provider: (projectId: string) => Promise<"active" | "inactive" | "unknown">,
): void;
```

- u2-projects-baseline supplies owned-project names on Users & roles and registers the project activity provider. Access owns that slot. A named project route asks the provider before `authorizeProject` and returns 404 for an inactive or unknown project for every persona, including System Admin.
- u5-matcher-advisor fills the AI log.
- u4-tracker-report adds the Submission tracker count to the shared navigation.
- The demo seed is coordinated by access. Each record is created by its owning unit. Reseeding does not move or recreate the demo submission after the window has moved.

### C11 — Project status contribution owned by u2-projects-baseline

```typescript
export function registerProjectMonthStatusProvider(
  provider: (projectIds: string[], months: string[]) => Promise<MonthStatusView[]>,
): void;
```

u3-monthly-forecast registers this provider and adds forecast-month status to Projects and Project baseline. u3 also registers the demo submission through the seed contributor.

### C12 — Gemini advisor draft

```typescript
export function draftAdvisorRecommendation(input: {
  prompt: string;
  timeoutMs: 30000;
}): Promise<
  | { ok: true; model: string; draft: AdvisorDraft; rawOutput: string }
  | { ok: false; reason: "UNAVAILABLE" }
>;
```

The prompt contains aggregated counts, roles, technologies, and skills, and no names or emails. The Gemini credential is not stored in the AI log, the audit log, or API responses. The call uses the Gemini integration already configured in this project.

### C13 — Shared forecaster UI owned by u1-access-personas

```typescript
export type StatusChipProps = { status: "SUBMITTED" | "DRAFT_ONLY" | "NOT_STARTED"; label: string };
export type ConfirmationDialogProps = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};
export type DataTableProps<T> = {
  columns: Array<{ key: string; header: string }>;
  rows: T[];
  emptyLabel: string;
};
export type FeedbackBannerProps = {
  kind: "loading" | "empty" | "error" | "info";
  message: string;
  onRetry?: () => void;
};
```

Access builds the shared status chip, confirmation dialog, data table, and feedback banner. A status chip shows an icon beside the status text. An error banner says what failed and offers Retry, and is never shown as an empty result.

## Contract ownership rules

- The provider unit owns the contract for the data and actions it provides. [Q3]
- One unversioned contract is kept. Additive fields are allowed, and consumers ignore unknown fields. A breaking change is updated in the provider and every consumer in the same change. [Q4]
- Failed writes are not retried automatically. [Q5]

## Integration order

The approved unit chain remains the delivery order. Later units contribute into slots owned by earlier units. The org report reads the matcher result from the skill matcher, and the skill matcher reads submitted forecasts from monthly forecasting. [Q6]

```yaml
units:
  - name: u1-access-personas
    kind: service
    depends_on: []
  - name: u2-projects-baseline
    kind: service
    depends_on: [u1-access-personas]
  - name: u3-monthly-forecast
    kind: service
    depends_on: [u1-access-personas, u2-projects-baseline]
  - name: u5-matcher-advisor
    kind: service
    depends_on: [u1-access-personas, u2-projects-baseline, u3-monthly-forecast]
  - name: u4-tracker-report
    kind: service
    depends_on: [u1-access-personas, u2-projects-baseline, u3-monthly-forecast, u5-matcher-advisor]
```

Text fallback: Access is first. Projects and baseline depends on access. Monthly forecasting depends on access and projects. Skill matcher and advisor depends on access, projects, and monthly forecasting. Tracker and org report depends on access, projects, monthly forecasting, and the skill matcher.

## Open questions

| Contract | Question | Blocks |
|---|---|---|
| — | None. | — |
