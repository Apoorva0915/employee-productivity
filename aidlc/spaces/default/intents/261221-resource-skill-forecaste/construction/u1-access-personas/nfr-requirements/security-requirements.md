# Security Requirements — u1-access-personas

**Upstream:** `functional-spec.md`, `rules.md` (BR1.1–BR1.15), `requirements.md` (NFR2, NFR3, NFR4, NFR8), `contract-summary.md` (C1, C6, C10), `technology-stack.md`.  
**Unit kind:** service — ExistingIdentity, ForecasterAccess, AuditLog, ForecasterUI.

| ID | Requirement |
|---|---|
| NFR2.1 | Every access request uses the existing session. An unauthenticated forecaster API request returns 401 and no protected data. An unsigned-in visit to a forecaster page goes to the existing sign-in page and keeps that forecaster path as the `next` query. The sign-in page carries `next` onto `/register` and onto `/api/auth/sso/start`. SSO start stores `next` in the existing session, and the SSO callback follows `landingPath`. Password login and registration send `next` with the sign-in request and return `landingPath`, and the browser follows that `landingPath`. A same-origin path starts with one `/` and is not `//host` and is not an absolute URL. `landingPath` uses that path only when the signed-in user may open it. Otherwise `landingPath` is the persona home. |
| NFR2.2 | Every access decision is made on the server. A denied request returns 403 and no protected data. Later units call `authorizePage(userId, page)` and `authorizeProject(userId, projectId, action)`. Every access decision reads the stored persona and the stored existing role from the database. A persona is not cached in the session. |
| NFR2.3 | Only a System Admin can change a persona, reassign ownership, or read the audit trail. Assigning Project Manager or Management to a pilot_admin, or clearing a pilot_admin's persona, returns 409. Persona management cannot add or remove the existing pilot_admin role. Clearing or changing a Project Manager who still owns projects returns 409 and says the projects must be reassigned first. |
| NFR2.4 | A Project Manager can view and edit only owned projects. Management can view every active project and edit none. System Admin can view every project and edit every project. A user with no forecaster persona can open no forecaster page. Project baseline `/projects/{projectId}` is authorized with `authorizePage(userId, "projects")` and `authorizeProject(userId, projectId, "view")`. `authorizeProject` keeps `authorizeProject(userId, projectId, action)`. Project activity comes from the access-owned contribution slot `registerProjectActivityProvider(provider: (projectId: string) => Promise<"active" \| "inactive" \| "unknown">)`, registered by projects and baseline when the application starts. The caller does not assert activity. When the provider is absent or returns unknown, Management and a Project Manager cannot open that project. System Admin can open every project. |
| NFR2.5 | Access adds two in-process calls to C6. `listOwnedProjectIds(actorUserId: string, userId: string)` returns the ProjectOwnership project identifiers for `userId` only after access authorizes `actorUserId`. A System Admin may read any user's owned project identifiers. Any other user may read only their own. Projects and baseline uses `listOwnedProjectIds` and does not write ProjectOwnership. The owned-projects provider only supplies project names. `createOwnership(tx: PrismaTransaction, projectId: string, ownerUserId: string)` is the seed-transaction write that projects and baseline calls to create the first ProjectOwnership. It refuses a second first-ownership write for the same project and appends OWNERSHIP_REASSIGN in that same transaction. Later units append audit entries with `appendAudit` inside the same transaction as the change. |
| NFR2.6 | Access owns a temporary placeholder at `/projects`, `/projects/{projectId}`, `/projects/{projectId}/forecast/{month}`, `/tracker`, `/report`, and `/advisor` until the owning later unit replaces that placeholder. The placeholder says the page is not available yet and offers a way back to Tasks. Access checks permission before showing it. This requirement settles the functional-design contradiction about undelivered homes: access owns only that placeholder, and the later unit owns the delivered page. |
| NFR2.7 | Access seeds these demo users only when `FORECASTER_DEMO_PASSWORD` is set, and stores only the existing password hash of that value. `pallav.jain@forecaster.example` is an employee with persona PROJECT_MANAGER and owns Project Phoenix. `hari.shankar@forecaster.example` is an employee with persona PROJECT_MANAGER and owns no project. `sahil.thukral@forecaster.example` is an employee with persona MANAGEMENT. `admin@forecaster.example` is a pilot_admin and is System Admin. The demo accounts sign in with the existing password login. When `FORECASTER_DEMO_PASSWORD` is unset, the seed creates none of these users. When one of these emails already exists, the seed leaves that user unchanged and does not promote it to pilot_admin or attach a persona. Reseeding does not duplicate or overwrite existing records. |
| NFR2.8 | The shared header shows the signed-in user and the forecast window for every signed-in user, and the forecaster persona when one is present. `GET /api/forecaster/access` returns the agreed access context: user, persona, home path, allowed links, and forecast window. Forecaster pages also show the same forecaster links in the left menu. Productivity pages keep the current top-header-only layout. |
| NFR2.9 | Users & roles shows a loading state, an empty state, and an error state. The audit date filter is a from and to range. The AI log includes the prompt, tool calls, output, model, user, time, the recorded edit, and the decision. |
| NFR2.10 | `appendAudit` refuses before and after values that contain an email address or a phone-number pattern of 10 or more digits. The month note, skills, and editable advisor draft use the same refusal. |
| NFR3.1 | Forecaster screens meet WCAG 2.1 AA. Every forecaster action is available by keyboard. Status is not conveyed by color alone. |
| NFR4.1 | Every forecaster action is available in current desktop Chrome, Edge, Firefox, and Safari. |
| NFR8.1 | Session secrets, password hashes, and Gemini credentials are not written to the audit log, the AI log, application logs, or API responses. |

## Threat considerations

| Threat | Mitigation |
|---|---|
| A user types a forecaster URL without permission | NFR2.2, NFR2.4 |
| An external return path is supplied as `next` | NFR2.1 accepts only a same-origin path this user may open |
| A pre-registered email becomes System Admin | NFR2.7 does not promote an existing email |
| A stale persona remains in the session | NFR2.2 reads the stored persona on every request |
| Audit entries are changed after they are written | Audit entries cannot be updated or deleted |
| A non-admin changes a persona | NFR2.3 |

## Assumptions & Open Questions

None.
