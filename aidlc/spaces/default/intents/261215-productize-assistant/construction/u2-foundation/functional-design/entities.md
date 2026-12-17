# Entities — u2-foundation

**Unit:** U2 `u2-foundation` (kind: service)  
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US1.1–US1.3, US5.1–US5.2, US6.1, US7.1), `requirements.md` (FR4, FR5, NFR4), `components.md` (IdentityAuth, AccessControl, OrgHierarchy), `contract-summary.md` (C1, C7).

Owns **User** and **ManagerReportee**. Does not own Task or ReminderRun.

```yaml
entities:
  - name: User
    description: >
      Authenticated application identity for local and SSO paths. One row per
      email; SSO links to the same User when emails match (FR5.3).
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: email
        logical_type: string
        required: true
        unique: true
        constraints: Normalized lowercase; valid email format at write.
      - name: passwordHash
        logical_type: string
        required: false
        unique: false
        constraints: >
          Required for local-only accounts; may be null for SSO-only users until
          a local password is set. Never returned on APIs.
      - name: role
        logical_type: enum
        required: true
        unique: false
        allowed_values: [employee, manager, pilot_admin]
        defaults: employee
        constraints: >
          pilot_admin may assign org links; manager capability for viewing is
          also implied by having reportees (OrgHierarchy), not role alone.
      - name: ssoSubject
        logical_type: string
        required: false
        unique: true
        constraints: IdP subject when linked via SSO; unique when present.
      - name: failedLoginCount
        logical_type: integer
        required: true
        unique: false
        defaults: 0
        min: 0
        constraints: >
          Count of consecutive local login failures inside the active 15-minute
          window that started at windowStartedAt (see BR2.6). Reset to 0 on
          successful login or when a new failure falls outside the prior window.
      - name: windowStartedAt
        logical_type: datetime
        required: false
        unique: false
        constraints: >
          UTC start of the current failure window. Null when count is 0.
          On a failure: if windowStartedAt is null or older than 15 minutes,
          set windowStartedAt = now and failedLoginCount = 1; else increment
          failedLoginCount. At count 5 within the window, set lockedUntil.
      - name: lockedUntil
        logical_type: datetime
        required: false
        unique: false
        constraints: UTC; when set and in the future, local login is rejected.
      - name: createdAt
        logical_type: datetime
        required: true
        unique: false
    entity_constraints:
      - Email uniquely identifies the User across local and SSO.
      - passwordHash and secrets never appear in API responses or logs.
    relationships:
      - name: manages
        target: ManagerReportee
        cardinality: one-to-many
        direction: User → ManagerReportee as manager
      - name: reports_to
        target: ManagerReportee
        cardinality: one-to-many
        direction: User → ManagerReportee as reportee

  - name: ManagerReportee
    description: >
      Pilot org-chart link. Same semantics whether created via pilot-admin UI
      or seed/config (AC6.1.3).
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: managerId
        logical_type: string
        required: true
        unique: false
        references: User.id
      - name: reporteeId
        logical_type: string
        required: true
        unique: false
        references: User.id
      - name: createdAt
        logical_type: datetime
        required: true
        unique: false
    entity_constraints:
      - managerId ≠ reporteeId.
      - Unique (managerId, reporteeId) pair.
    relationships:
      - name: manager
        target: User
        cardinality: many-to-one
        direction: ManagerReportee → User
      - name: reportee
        target: User
        cardinality: many-to-one
        direction: ManagerReportee → User

  - name: Session
    description: >
      Non-persisted (or cookie-backed) authenticated session view issued by
      IdentityAuth. Not a database table; iron-session or equivalent cookie.
    attributes:
      - name: userId
        logical_type: string
        required: true
        unique: false
        references: User.id
      - name: email
        logical_type: string
        required: true
        unique: false
      - name: role
        logical_type: enum
        required: true
        unique: false
        allowed_values: [employee, manager, pilot_admin]
    entity_constraints:
      - Created only when SESSION_SECRET is configured (fail-closed).
      - Destroyed on logout.
    relationships: []
```

## Summary

| Entity | Persisted? | Owner component |
|--------|------------|-----------------|
| User | Yes | IdentityAuth |
| ManagerReportee | Yes | OrgHierarchy |
| Session | Cookie / memory | IdentityAuth |

AccessControl owns **no** entities — pure policy over User + ManagerReportee.
