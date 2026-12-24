# Functional Spec — u1-access-personas

**Unit:** U1 `u1-access-personas`
**Upstream:** `stories.md` (US1.1, US1.2, US8.1, US8.2, US9.1, US10.1, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

## Scope

This unit delivers sign-in landing, personas, ownership, the audit log, and the shared navigation for the forecaster inside the existing Employee Productivity Assistant.

## Assumptions (settled for this Unit)

- The existing session remains the only sign-in. [Q2]
- Each existing signed-in page that already loads the signed-in user loads access context and passes persona, forecaster links, and the forecast window into the shared header. The shell itself does not call access. [Q3]
- Later units register contributions when the application starts. [Q5]

## Permission matrix

| Persona | Projects | Forecast month | Submission tracker | Org report | Reskill vs hire advisor | Users & roles | Audit & AI log |
|---|---|---|---|---|---|---|---|
| Project Manager | Open owned projects | View and edit owned projects | No | No | No | No | No |
| Management | Open every active project | View every active project and edit none | Open | Open | Open | No | No |
| System Admin | Open every project | View and edit every project | Open | Open | Open | Open | Open |
| No forecaster persona | No | No | No | No | No | No | No |

Later units call `authorizePage` before opening a forecaster page and `authorizeProject` before viewing or editing a project.

Page routes:

| Page | Route |
|---|---|
| Projects | `/projects` |
| Project baseline | `/projects/{projectId}` |
| Forecast month | `/projects/{projectId}/forecast/{month}` |
| Submission tracker | `/tracker` |
| Org report | `/report` |
| Reskill vs hire advisor | `/advisor` |
| Users & roles | `/users` |
| Audit & AI log | `/audit` |
| Access denied | `/denied` |
| Tasks | `/tasks` |

If a Project Manager or Management user lands on a home page that has not been delivered yet, access owns a temporary placeholder at that route. The placeholder shows a loading-complete empty state that says the page is not available yet and offers a way back to Tasks. The owning later unit replaces that placeholder with the delivered page.

## Derived entity view

```mermaid
erDiagram
  User ||--o| ForecasterPersona : has
  User ||--o{ ProjectOwnership : owns
  User ||--o{ AuditEntry : acts
```

Text fallback: A User may have one ForecasterPersona, may own many projects, and may be the actor of many audit entries.

## Derived rules summary

| ID | Rule |
|---|---|
| BR1.1 | Sign-in landing follows the persona home or an allowed internal return path. |
| BR1.2 | The shared header shows allowed forecaster links. |
| BR1.3 | Unauthenticated forecaster requests are refused. |
| BR1.4 | The stored persona is read on every request. |
| BR1.5 | Page and project access is enforced on the server. |
| BR1.6 | Forecaster screens are keyboard-operable. |
| BR1.7 | Only a System Admin changes a forecaster persona. |
| BR1.8 | Ownership can be reassigned only to another Project Manager. |
| BR1.9 | Audit entries are insert-only. |
| BR1.10 | Empty and failed audit loads are distinct. |
| BR1.11 | Existing productivity features remain. |
| BR1.12 | Stored free text is preserved. |
| BR1.13 | A missing display name falls back to the email local part. |
| BR1.14 | Access computes the forecast window. |
| BR1.15 | Access creates the first project ownership. |

## Workflows

### Sign in and land

1. The user signs in with the existing email and password, SSO, or registration.
2. The existing sign-in page keeps an optional same-origin `next` query. Password login and registration send that `next` path with the sign-in request. SSO start stores that `next` path in the existing session before leaving for the identity provider, and the SSO callback reads it back.
3. Access reads the existing user and the stored forecaster persona.
4. If `next` is an internal path this user may open, that path is `landingPath`. Otherwise the persona home is `landingPath`.
5. Password login and registration include `landingPath` in the success result. The SSO callback redirects to `landingPath`. None of these three exits always opens Tasks.
6. The browser follows `landingPath`.

### Change persona

1. A System Admin opens Users & roles. Each row shows name, email, existing role, forecaster persona, and owned projects.
2. Owned project identifiers come from ProjectOwnership. The owned-projects provider supplies project names. When that provider is absent, Users & roles shows the owned project identifiers.
3. The System Admin chooses No forecaster persona, Project Manager, or Management and selects Save persona.
4. Access checks that the caller is System Admin, that the target is not pilot_admin, and that a Project Manager who still owns projects is not cleared or changed. That ownership check uses ProjectOwnership rows in the same transaction as the persona write.
5. Access stores the persona and appends PERSONA_CHANGE, with the previous and new persona, in the same transaction.

### Reassign ownership

1. A System Admin opens Reassign for an owned project.
2. The dialog lists other Project Managers. If none exist, Reassign is unavailable.
3. Confirming the dialog reassigns ownership and appends OWNERSHIP_REASSIGN, with the previous and new owner, in the same transaction.

### Create first ownership

1. Access coordinates the demo seed.
2. Access seeds the Project Manager who owns Phoenix, the Project Manager who owns no project, the Management user, and the System Admin.
3. Projects and baseline creates the provided project and asks access to create the first ProjectOwnership.
4. Monthly forecasting then adds the demo submission.
5. Reseeding does not duplicate or overwrite existing records and does not move the demo submission.

### Read audit

1. A System Admin opens Audit & AI log.
2. Access authorizes the read before returning audit entries, newest first.
3. The audit trail can be filtered by project and date.
4. The AI log is filled by the advisor contribution. It includes the prompt, tool calls, output, model, user, and time.

### Access denied

1. When a signed-in user opens a page that persona cannot open, Access denied names that persona and that page.
2. Access denied offers a way back to that user's home.

### Shared forecaster UI

1. The status chip shows an icon beside the status text.
2. The confirmation dialog asks before a destructive action.
3. The data table can render a cell, including a status chip or a row action.
4. The feedback banner shows loading, empty, error, success, or conflict. An error says what failed and offers Retry.
5. Users & roles and Audit & AI log distinguish loading, empty, and error.

## State transitions

| Entity | From | To | Trigger |
|---|---|---|---|
| ForecasterPersona | NONE | PROJECT_MANAGER or MANAGEMENT | Save persona by System Admin |
| ForecasterPersona | PROJECT_MANAGER | MANAGEMENT or NONE | Save persona when the user owns no projects |
| ForecasterPersona | MANAGEMENT | PROJECT_MANAGER or NONE | Save persona by System Admin |
| ProjectOwnership | absent | one Project Manager | Access creates the first ownership during the demo seed |
| ProjectOwnership | one Project Manager | another Project Manager | Reassign by System Admin |
| AuditEntry | absent | recorded | Append in the change transaction |

## API surface (behavioural)

- `GET /api/forecaster/access` returns the signed-in persona, allowed forecaster links, and forecast window. Missing session returns 401.
- `GET /api/forecaster/users` lists users for a System Admin. Missing session returns 401. A non-admin returns 403.
- `PUT /api/forecaster/users/{userId}/persona` saves a persona. Invalid input returns 400. Missing session returns 401. A non-admin returns 403. An unknown user returns 404. A Project Manager who still owns projects returns 409.
- `PUT /api/forecaster/projects/{projectId}/ownership` reassigns ownership. Invalid input returns 400. Missing session returns 401. A non-admin returns 403. An unknown project returns 404. A new owner who is not another Project Manager returns 409.
- `GET /api/forecaster/audit` returns the audit trail. Missing session returns 401. A non-admin returns 403.
- `GET /api/forecaster/ai-log` returns the AI log. Missing session returns 401. A non-admin returns 403.
- Later units call `authorizePage` and `authorizeProject` in process.

## Hand-offs

Later units register owned projects, the AI log, the tracker count, and seed contributions when the application starts. An absent owned-projects provider returns no owned-project names, and Users & roles still shows owned project identifiers from ProjectOwnership. An absent AI-log provider returns an empty AI log. An absent tracker-count provider leaves the count unset.

## Out of scope

- A separate forecaster login.
- Replacing existing employee, manager, or pilot_admin roles.
- Creating projects.

## Assumptions & Open Questions

None.
