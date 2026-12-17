# Functional Spec — u2-foundation

**Unit:** U2 `u2-foundation` (kind: service)  
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md`, `requirements.md`, `components.md`, `contract-summary.md` (C1, C7).  
**Stories:** US1.1–US1.3, US5.1–US5.2 (authz + reportees), US6.1, US7.1 AC7.1.3.  
**Screens:** S1 Login/Register/SSO, S5 Pilot admin (compose into U1 AuthShell / AppShell).

## Scope

Deliver the security spine:

- IdentityAuth — local register/login with lockout, SSO (OIDC), session create/destroy, SESSION_SECRET fail-closed
- OrgHierarchy — ManagerReportee assign/remove/list reportees
- AccessControl — shared `authorize` module (C7) for feature Units
- Auth + pilot-admin WebApp screens on C1 APIs

Does **not** own: Task CRUD UI/API (U3), digests (U4/U5), summaries (U6), health/logs (U7), AppShell chrome tokens (U1).

## Assumptions (settled for this Unit)

- **SSO:** Generic **OIDC** (Cognito Hosted UI or enterprise OIDC via env: issuer, client id/secret, redirect URI). Exact vendor is config, not a second code path.
- **Roles:** `employee` | `manager` | `pilot_admin` on User; manager **view** rights also require ManagerReportee rows.
- **Pilot admin:** At least one `pilot_admin` may be seeded; UI assign uses C1 org APIs.

## Derived entity view

```mermaid
erDiagram
  User ||--o{ ManagerReportee : manages
  User ||--o{ ManagerReportee : reports_to
  User ||--o| Session : has
```

*Text fallback:* User owns many ManagerReportee rows as manager or reportee; Session references one User.

## Derived rules summary

| ID | Statement |
|----|-----------|
| BR2.1 | SESSION_SECRET fail-closed |
| BR2.2–BR2.4 | Register validation / create / duplicate |
| BR2.5–BR2.7 | Login / lockout / 401 |
| BR2.8–BR2.9 | SSO link / failure |
| BR2.10–BR2.12 | authorize self / manager read / peer deny |
| BR2.13–BR2.15 | Org admin + empty reportees list |

## Workflows

### WF1 — Local register

Stories: US1.1

1. Unauthenticated user opens `/register` (AuthShell from U1).
2. Submits email + password.
3. IF SESSION_SECRET missing → fail closed (BR2.1); show configuration error.
4. IF password < 8 → 422 validation; no User (BR2.2).
5. IF email exists → generic failure (BR2.4).
6. ELSE create User (hash password), create Session, redirect into app (e.g. `/tasks`) (BR2.3).

### WF2 — Local login with lockout

Stories: US1.2

1. User opens `/login`, submits credentials.
2. IF lockedUntil in future → 429 lockout (BR2.6).
3. IF invalid credentials → apply BR2.6 window algorithm: restart window (count=1) when `windowStartedAt` is null or ≥15 minutes old; else increment `failedLoginCount`; at count 5 set `lockedUntil = now+15m`; respond 401 (or 429 if newly locked).
4. IF valid → set failedLoginCount=0, clear windowStartedAt and lockedUntil, create Session, redirect (BR2.5).
5. Unauthenticated call to user-scoped API → 401 (BR2.7).

### WF3 — SSO sign-in and same-email link

Stories: US1.3

1. User activates SSO on login → `GET /api/auth/sso/start` → 302 to IdP.
2. IdP callback → `GET /api/auth/sso/callback`.
3. On success: find User by email or ssoSubject; if email matches existing local User, set/link ssoSubject; else create User; Session; redirect (BR2.8).
4. On failure/cancel: no Session; clear error or login options (BR2.9).

### WF4 — Logout

1. Authenticated user activates Sign out (shell → U2).
2. `POST /api/auth/logout` destroys Session → 204 / ok; AuthShell routes.

### WF5 — authorize for feature Units (C7)

Stories: US5.1, US5.2

1. Feature Unit receives actor Session + target userId + action (`read` | `mutate` | `admin`).
2. Call `authorize({ actorUserId, targetUserId, action })` per contract-summary C7 (normative port shape).
3. Self + read|mutate → allow (BR2.10).
4. Manager + reportee + action read → allow (BR2.11).
5. action admin → allow only when actor.role is pilot_admin (BR2.13); used by org APIs.
6. Else → `{ allowed: false, reason: "forbidden" }` (BR2.12); unauthenticated actors → `reason: "unauthenticated"`. HTTP edge maps to 403 / 401.
7. Task/summary/reminder **UI** for manager view is U3/U4/U6; they must call C7 before data access. No open `userId` override without authorize.

### WF6 — Pilot admin list / assign / remove

Stories: US6.1

1. Pilot admin opens `/admin` (AppShell; `showAdminNav` true when role is pilot_admin).
2. List: `GET /api/org/relationships` — handler calls `authorize(..., action: "admin")` first; 200 with links (may be empty); 401 if no session; 403 if not pilot_admin (BR2.13).
3. Assign: `POST /api/org/relationships` with managerId + reporteeId — same admin authorize → 201 (BR2.13).
4. Remove: `DELETE /api/org/relationships/{id}` — same admin authorize → 204 (BR2.14).
5. Seeded rows use identical authorize evaluation (BR2.13 / AC6.1.3).

### WF7 — Reportees for picker

Stories: US5.1 AC5.1.2, US5.2 AC5.2.2 (data side)

1. Authenticated user `GET /api/org/reportees`.
2. Returns only that actor’s reportees; empty array if none — never the full user directory (BR2.15).
3. U3 wires picker UI to this list (not `/api/users` all-users).

## State transitions

### User local lockout

```mermaid
stateDiagram-v2
  [*] --> Active: register / unlock expiry
  Active --> Active: failed login (count < 5 in window)
  Active --> Locked: 5 failures inside 15-min windowStartedAt
  Locked --> Active: lockedUntil passed + valid login
  Active --> Active: successful login (reset count + window)
```

*Text fallback:* Active accounts accumulate failures inside a 15-minute window started at `windowStartedAt`; five in-window failures → Locked until `lockedUntil`; success clears count and window.

### Session

```mermaid
stateDiagram-v2
  [*] --> None
  None --> Authenticated: register / login / SSO success
  Authenticated --> None: logout / secret missing refuse / cookie cleared
```

## API surface (behavioural)

Align with C1: register, login (429 lockout), SSO start/callback, logout, org relationships list/create/delete, reportees list. Problem details RFC 7807 on HTTP errors.

C7 export (contract-summary is normative):  
`authorize(input: { actorUserId: string; targetUserId: string; action: "read" | "mutate" | "admin" }) => { allowed: true } | { allowed: false; reason: "unauthenticated" | "forbidden" }`.

## Hand-offs

| Concern | Owner |
|---------|--------|
| Shell chrome / AuthShell layout | u1-app-shell |
| Task list/edit UI and task APIs | u3-tasks (must call C7) |
| Health + structured logs | u7-ops |
| SESSION_SECRET fail-closed | **this Unit** (AC7.1.3) |

## Out of scope

- Meeting summarisation / proactive agent  
- Replacing Compose Postgres or adding Cognito IaC this Unit (config + code paths only)  
- Digest job privilege (U5)
