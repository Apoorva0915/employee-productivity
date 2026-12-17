# Entities — u4-reminders

**Unit:** U4 `u4-reminders` (kind: service)  
**Upstream:** `unit-of-work.md`, `stories.md` (US3.1–US3.2, US5.1 reminder views), `requirements.md`, `components.md` (ReminderDigest), `contract-summary.md` (C3, C7, C8, C9).

Owns **ReminderRun**. Does not own Task, User, Session, or the secured digest job entrypoint (U5).

```yaml
entities:
  - name: ReminderRun
    description: >
      Audit row for a digest (or channel) send attempt for one User.
      Created when an email digest is actually sent (or skipped is not
      persisted as a send — zero-pending users get no ReminderRun).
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
      - name: channel
        logical_type: enum
        required: true
        unique: false
        allowed_values: [in_app, email]
        constraints: Digest send uses email; in_app projection does not require a ReminderRun row.
      - name: ranAt
        logical_type: datetime
        required: true
        unique: false
        defaults: now
      - name: payloadSummary
        logical_type: string
        required: true
        unique: false
        constraints: Short audit text (e.g. digest title list); never store secrets.
    relationships:
      - name: user
        target: User
        cardinality: many_to_one
        description: Subject who received (or was targeted by) the run.
```

## Derived (non-persisted)

| Name | Description |
|------|-------------|
| InAppReminderItem | Projection for C3: `{ taskId, title, overdue }` from C8 pending/overdue for an authorized subject. Empty list ⇒ no banner (AC3.1.2). |

## Ownership

| Entity | Owner |
|--------|-------|
| ReminderRun | **u4-reminders** |
| Task / overdue semantics | u3-tasks (via C8) |
| authorize / Session | u2-foundation (C7) |
| Digest job auth + schedule | u5-digest-worker |
