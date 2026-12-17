# Business Rules — u2-foundation

**Unit:** U2 `u2-foundation`  
**Upstream:** US1.1–US1.3, US5.1–US5.2, US6.1, AC7.1.3; FR4, FR5, NFR4; C1, C7.

```yaml
rules:
  - id: BR2.1
    statement: SESSION_SECRET is required; auth fails closed without it.
    category: policy
    applies_to: Session / IdentityAuth startup and auth handlers
    trigger: Any auth flow that would create or read a session cookie.
    logic: >
      IF SESSION_SECRET is missing or blank THEN refuse to create sessions and
      reject auth requests with a clear server/configuration error — never use
      a hardcoded or insecure default.
    violation_behaviour: Using a default secret fails AC7.1.3 / NFR4.
    source: NFR4 / AC7.1.3 / FR5.1

  - id: BR2.2
    statement: Local password must be at least 8 characters on register.
    category: validation
    applies_to: User.passwordHash / register
    trigger: POST /api/auth/register
    logic: >
      IF password length < 8 THEN reject with validation error and create no User.
    violation_behaviour: Creating a short-password account fails AC1.1.2.
    source: AC1.1.2 / FR5.1

  - id: BR2.3
    statement: Successful register creates User and authenticated session.
    category: policy
    applies_to: User, Session
    trigger: Valid new email + password ≥ 8 on register
    logic: >
      IF email is new AND password valid THEN create User, establish Session,
      and treat the actor as signed in.
    violation_behaviour: Account without session or session without User fails AC1.1.1.
    source: AC1.1.1 / FR5.1

  - id: BR2.4
    statement: Duplicate email registration is rejected generically.
    category: validation
    applies_to: User.email
    trigger: Register with an email that already exists
    logic: >
      IF email already taken THEN reject without revealing other users’ data
      beyond a generic failure.
    violation_behaviour: Leaking whether an email exists beyond generic failure fails AC1.1.3.
    source: AC1.1.3

  - id: BR2.5
    statement: Valid local credentials establish a session.
    category: policy
    applies_to: Session
    trigger: POST /api/auth/login with correct email/password and not locked
    logic: >
      IF credentials match AND account is not locked THEN create Session for that User.
    violation_behaviour: Incorrect accept/reject fails AC1.2.1.
    source: AC1.2.1 / FR5.1

  - id: BR2.6
    statement: Five failed local logins within a sliding 15-minute window lock the account.
    category: constraint
    applies_to: User.failedLoginCount, User.windowStartedAt, User.lockedUntil
    trigger: Failed local login attempt
    logic: >
      On each failed local login for an account that is not already locked:
      IF windowStartedAt is null OR now − windowStartedAt ≥ 15 minutes
      THEN set windowStartedAt = now and failedLoginCount = 1
      ELSE increment failedLoginCount by 1.
      IF failedLoginCount reaches 5 THEN set lockedUntil = now + 15 minutes
      (HTTP 429 per C1) and keep rejecting local logins while lockedUntil is in
      the future. Successful login sets failedLoginCount = 0, clears
      windowStartedAt and lockedUntil. Failures outside the window never
      accumulate with older attempts — the window restarts.
    violation_behaviour: Unlimited retries or a scalar counter without window decay fail AC1.2.2 / FR5.1.
    source: AC1.2.2 / FR5.1 / C1

  - id: BR2.7
    statement: User-scoped APIs require an authenticated session.
    category: authorization
    applies_to: All user-scoped HTTP APIs consuming C7
    trigger: Request without valid session
    logic: >
      IF no valid Session THEN return 401 (unauthenticated) and no user data.
    violation_behaviour: Anonymous access fails AC1.2.3 / FR4.3.
    source: AC1.2.3 / FR4.3

  - id: BR2.8
    statement: Successful SSO signs in the linked User.
    category: policy
    applies_to: Session, User.ssoSubject
    trigger: SSO callback completes with IdP identity
    logic: >
      IF IdP login succeeds THEN resolve or create User and establish Session.
      IF a User with the same email already exists THEN link ssoSubject to that User
      (one identity) rather than creating a duplicate.
    violation_behaviour: Duplicate Users for same email fail AC1.3.1 / AC1.3.2 / FR5.2–FR5.3.
    source: AC1.3.1 / AC1.3.2 / FR5.2 / FR5.3

  - id: BR2.9
    statement: Failed or cancelled SSO leaves the user unsigned-in with a clear outcome.
    category: policy
    applies_to: Session
    trigger: SSO error or user cancel
    logic: >
      IF SSO fails or is cancelled THEN do not create a Session; surface a clear
      error or return to login options.
    violation_behaviour: Silent success or opaque failure fails AC1.3.3.
    source: AC1.3.3

  - id: BR2.10
    statement: authorize allows self for read and mutate.
    category: authorization
    applies_to: C7 authorize
    trigger: Feature Unit calls authorize(actor, target, read|mutate)
    logic: >
      IF actorUserId equals targetUserId AND actor is authenticated THEN allow.
    violation_behaviour: Denying self breaks FR4 / feature Units.
    source: FR4.1 / FR4.3 / C7

  - id: BR2.11
    statement: authorize allows manager read of reportees; denies mutate of reportees’ data by default this release.
    category: authorization
    applies_to: C7 authorize action read
    trigger: Manager requests another user’s scoped data
    logic: >
      IF a ManagerReportee row exists with managerId=actor and reporteeId=target
      AND action is read THEN allow. Mutate of another user’s tasks remains denied
      (manager view-only per US5.1).
    violation_behaviour: Blocking manager read or allowing manager mutate fails US5.1.
    source: AC5.1.1 / AC5.1.3 / FR4.1 / C7

  - id: BR2.12
    statement: Peers and non-reportees are forbidden (403).
    category: authorization
    applies_to: C7 authorize
    trigger: Actor requests another user’s data without manager link
    logic: >
      IF actor ≠ target AND no manager→reportee link THEN deny with reason forbidden (403).
    violation_behaviour: Open userId override fails AC5.2.1 / FR4.2.
    source: AC5.2.1 / FR4.2 / C7

  - id: BR2.13
    statement: Org mutations require C7 authorize with action admin (pilot_admin role).
    category: authorization
    applies_to: OrgHierarchy / C1 org APIs / C7
    trigger: GET/POST/DELETE /api/org/relationships
    logic: >
      Org HTTP handlers MUST call authorize({ actorUserId, targetUserId: actorUserId
      or the affected managerId, action: "admin" }) before list/assign/remove.
      authorize allows admin WHEN actor.role is pilot_admin; otherwise deny
      forbidden (403). Seeded relationships obey the same authorize evaluation
      as UI-created ones. Role checks are not a parallel HTTP-only path.
    violation_behaviour: Non-admin assign or unequal seed vs UI rules fail US6.1 / C7.
    source: AC6.1.1 / AC6.1.2 / AC6.1.3 / C7 admin

  - id: BR2.14
    statement: Removing a relationship revokes manager access.
    category: authorization
    applies_to: ManagerReportee, C7
    trigger: Relationship deleted; subsequent authorize(read)
    logic: >
      IF the ManagerReportee row is gone THEN manager read of that reportee is denied.
    violation_behaviour: Stale allow after remove fails AC6.1.2.
    source: AC6.1.2

  - id: BR2.15
    statement: Reportee picker data lists only the actor’s reportees (may be empty).
    category: constraint
    applies_to: GET /api/org/reportees
    trigger: Authenticated manager (or any user) requests reportees
    logic: >
      IF actor has zero reportees THEN return empty list (not other employees).
      Never return the full user directory for picker population.
    violation_behaviour: Returning all users fails AC5.1.2 / AC5.2.2 foundation side.
    source: AC5.1.2 / AC5.2.2 / FR4.2
```

## Rules summary

| ID | Category | Statement |
|----|----------|-----------|
| BR2.1 | policy | SESSION_SECRET fail-closed |
| BR2.2–BR2.4 | validation/policy | Register policy |
| BR2.5–BR2.7 | policy/constraint/authz | Login, lockout, 401 |
| BR2.8–BR2.9 | policy | SSO link / failure |
| BR2.10–BR2.12 | authorization | C7 self / manager / peer |
| BR2.13–BR2.15 | authorization/constraint | Org assign + reportees list |
