# Entities — u3-tasks

**Unit:** U3 `u3-tasks` (kind: service)  
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US2.1–US2.2, US5.1–US5.2, US3.1 banner host), `requirements.md`, `components.md` (TaskManagement), `contract-summary.md` (C2, C7).

Owns **Task**. Does not own User, ManagerReportee, ReminderRun, or Session.

```yaml
entities:
  - name: Task
    description: >
      Work item owned by exactly one User. Listed as pending or completed;
      overdue is a derived view for pending tasks whose dueDate is before
      start of today UTC (not a stored status).
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: userId
        logical_type: string
        required: true
        unique: false
        references: User.id
        constraints: Owner; mutations only by owner (BR3.x).
      - name: title
        logical_type: string
        required: true
        unique: false
        constraints: Non-empty after trim on create/update.
      - name: dueDate
        logical_type: date
        required: false
        unique: false
        constraints: Calendar date UTC; null allowed.
      - name: status
        logical_type: enum
        required: true
        unique: false
        allowed_values: [pending, completed]
        defaults: pending
      - name: completedAt
        logical_type: datetime
        required: false
        unique: false
        constraints: Set when status becomes completed; cleared if reopened (not in this release).
      - name: createdAt
        logical_type: datetime
        required: true
        unique: false
      - name: updatedAt
        logical_type: datetime
        required: true
        unique: false
    entity_constraints:
      - status completed implies completedAt is set.
      - Overdue is NOT a status value; computed on read for pending + dueDate < today UTC.
    relationships:
      - name: owner
        target: User
        cardinality: many-to-one
        direction: Task → User (owned by IdentityAuth; this Unit only stores userId)
```

## Summary

| Entity | Persisted? | Owner component |
|--------|------------|-----------------|
| Task | Yes | TaskManagement |

User/ManagerReportee remain u2-foundation; picker data via C1 reportees API.
