# Entities — u1-access-personas

**Unit:** U1 `u1-access-personas` (kind: service)
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US1.1, US1.2, US8.1, US8.2, US9.1, US10.1, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

This unit owns ForecasterPersona, ProjectOwnership, and AuditEntry. It reads the existing User and does not change the existing user role.

```yaml
entities:
  - name: User
    description: Existing application identity. Read by access. Owned by ExistingIdentity.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: email
        logical_type: string
        required: true
        unique: true
      - name: role
        logical_type: enum
        required: true
        allowed_values: [employee, manager, pilot_admin]
    relationships:
      - name: forecasterPersona
        target: ForecasterPersona
        cardinality: one-to-zero-or-one
  - name: ForecasterPersona
    description: Optional Project Manager or Management persona stored beside the existing user.
    attributes:
      - name: userId
        logical_type: string
        required: true
        unique: true
        references: User.id
      - name: persona
        logical_type: enum
        required: true
        allowed_values: [PROJECT_MANAGER, MANAGEMENT]
      - name: displayName
        logical_type: string
        required: false
        constraints: >
          Set only by the demo seed. When absent, the display name is the part of the email before @.
          Clearing a persona removes this row, so a stored display name is dropped.
          A System Admin has no ForecasterPersona row and is named by the part of the email before @.
      - name: updatedAt
        logical_type: datetime
        required: true
    entity_constraints:
      - A pilot_admin has no ForecasterPersona row. Every pilot_admin is System Admin.
      - Absence of a ForecasterPersona row for a non-admin means no forecaster persona.
  - name: ProjectOwnership
    description: The Project Manager who owns a project. Access creates the first ownership when the demo seed asks access to create it.
    attributes:
      - name: projectId
        logical_type: string
        required: true
        unique: true
      - name: ownerUserId
        logical_type: string
        required: true
        references: User.id
        constraints: The owner must be a Project Manager.
      - name: updatedAt
        logical_type: datetime
        required: true
    entity_constraints:
      - Access creates the first ProjectOwnership. Projects and baseline asks access to create it and does not insert ownership itself.
  - name: AuditEntry
    description: Insert-only record of a forecaster change.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: at
        logical_type: datetime
        required: true
      - name: actorUserId
        logical_type: string
        required: true
        references: User.id
      - name: action
        logical_type: enum
        required: true
        allowed_values: [ROW_ADD, ROW_EDIT, ROW_REMOVE, NOTE_SAVE, SUBMIT, REVISE, PERSONA_CHANGE, OWNERSHIP_REASSIGN]
      - name: projectId
        logical_type: string
        required: false
      - name: month
        logical_type: string
        required: false
        constraints: YYYY-MM when present.
      - name: line
        logical_type: string
        required: false
      - name: before
        logical_type: json
        required: true
        constraints: The values before the change. Null is allowed only when there was no earlier value.
      - name: after
        logical_type: json
        required: true
        constraints: The values after the change.
    entity_constraints:
      - No update and no delete.
      - Written in the same transaction as the change it records.
      - PERSONA_CHANGE stores the previous and new persona.
      - OWNERSHIP_REASSIGN stores the previous and new owner.
      - Forecast audit entries store the before and after values of the row, note, or month that changed.
```

## Summary

ForecasterPersona sits beside the existing User. ProjectOwnership names one Project Manager for each project. AuditEntry records forecaster changes and cannot be edited.

## Assumptions & Open Questions

None.
