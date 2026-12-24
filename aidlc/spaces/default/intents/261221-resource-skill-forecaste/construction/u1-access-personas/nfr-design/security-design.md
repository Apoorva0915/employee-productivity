# Security Design — u1-access-personas

**Upstream:** `security-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Defense in depth

One in-process access module, `src/lib/forecaster/access`, owns every access decision. Every forecaster route and page calls that module. [Q1] [NFR2.2]

The existing iron-session cookie identifies the user. The access module then reads the stored existing role and the stored ForecasterPersona from PostgreSQL on every decision. [NFR2.1, NFR2.2]

## Session and landing

Password login and registration accept `next` and return `landingPath`. The existing login page and registration page follow that `landingPath`. The sign-in page carries `next` onto `/register` and `/api/auth/sso/start`. SSO start stores `next` in the existing session. The SSO callback reads the stored `next` and redirects to `landingPath`. A cancelled or failed SSO return keeps that stored `next` and also puts that same-origin `next` on the login URL, as `/login?sso=cancelled&next=<path>` or `/login?sso=failed&next=<path>`. The next password login, registration, or SSO start uses that query `next`. When the query is absent, the server uses the `next` stored in the session. [NFR2.1]

`landingPath` decodes `next` until the value no longer changes. A `next` value that cannot be decoded is rejected, and `landingPath` then returns the persona home. A same-origin path starts with one `/`. It is rejected when the decoded path starts with `//`, when it is an absolute URL, when it contains a backslash or a control character, and when the character immediately after the leading `/` is an encoded slash or backslash. `landingPath` uses an accepted path only when this user may open it. Otherwise it returns the persona home.

An unauthenticated forecaster API request returns 401. An unauthenticated forecaster page redirects to `/login?next=<that forecaster path>`.

## Authorization

`authorizePage(userId, page)` and `authorizeProject(userId, projectId, action)` keep the agreed C6 shapes. Project baseline uses `authorizePage(userId, "projects")` and `authorizeProject(userId, projectId, "view")`. [NFR2.4]

Projects and baseline registers `registerProjectActivityProvider`. `authorizeProject` asks that provider whether the project is active, inactive, or unknown. An absent activity provider is treated as unknown. Management and a Project Manager are refused when the project is inactive or unknown, including a Project Manager who owns that inactive project. System Admin may still open an inactive project.

Persona management refuses any change to a pilot_admin, including clearing that persona, with 409. [NFR2.3]

## Ownership calls

`listOwnedProjectIds(actorUserId, userId)` authorizes `actorUserId` before returning ProjectOwnership identifiers. A System Admin may read any user's owned project identifiers. Any other user may read only their own. [NFR2.5]

`createOwnership(tx, projectId, ownerUserId)` is the seed-transaction write. `ownerUserId` must be a Project Manager. When that project already has ownership, the call returns without writing and without an error. This settles NFR2.5: a second first-ownership write is a silent no-op so reseeding can finish.

The demo-seed marker is the Prisma model `ForecasterDemoSeed`, keyed by `userId`, with `seededAt`. The demo seed writes that row in the same transaction as each demo user it creates. A later seed treats a marked user as a demo user created by an earlier demo seed. An unmarked user who already used that email is an unrelated account and is left unchanged. When Project Phoenix has no ownership and the stored demo Project Manager is a marked user who still has the Project Manager persona, access creates that first ownership even when this run did not create the user. The actor recorded on that first OWNERSHIP_REASSIGN is the marked demo System Admin. When `admin@forecaster.example` is unmarked, the actor is that marked demo Project Manager. When the demo Project Manager email belongs to an unmarked account, access does not attach Project Phoenix to that user.

## Demo users

The local seed command requires `FORECASTER_DEMO_PASSWORD`. When that variable is unset, the seed command stops before writing and says that the variable must be set. The value is hashed with the existing password hash. No password is hardcoded. [NFR2.7]

## Placeholder pages

Access owns a temporary placeholder at each later forecaster route until the owning unit replaces it. The placeholder checks permission first. [NFR2.6]

## Audit integrity

`appendAudit` is the only write. A row-level PostgreSQL trigger refuses UPDATE and DELETE on the audit table. A separate statement-level PostgreSQL trigger refuses TRUNCATE. [Q2] `appendAudit` refuses an email address or a phone-number pattern in before and after. `line` is a stable row identifier and never holds free text. The month note, skills, and editable advisor draft use the same email and phone-number refusal. [NFR2.10]

## Input and secrets

Forecaster API JSON is validated with Zod. Session secrets, password hashes, and Gemini credentials stay out of the audit log, the AI log, application logs, and API responses. [NFR8.1]

## Screens

`GET /api/forecaster/access` returns the agreed access context. Each signed-in page that already loads the signed-in user loads that context and passes it into the shared header. Forecaster pages also show the same forecaster links in the left menu. [NFR2.8]

Users & roles and Audit & AI log use the shared feedback banner for loading, empty, and error. The audit date filter is a from and to range. The AI log includes the prompt, tool calls, output, model, user, time, the recorded edit, and the decision. [NFR2.9]

## Accessibility

Every forecaster screen meets WCAG 2.1 AA. Shared forecaster controls are keyboard-operable and show status text beside any status color. Every forecaster action is available in current desktop Chrome, Edge, Firefox, and Safari. [NFR3.1, NFR4.1]

## Threat → control map

| Threat | Control |
|---|---|
| Open redirect through `next` | Same-origin path check in `landingPath` |
| Stale persona | Database read on every decision |
| Audit tampering | Append-only module and database trigger |
| Existing email promoted to System Admin | Seed leaves an existing email unchanged |
