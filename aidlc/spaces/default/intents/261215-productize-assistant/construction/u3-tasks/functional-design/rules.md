# Business Rules — u3-tasks

**Unit:** U3 `u3-tasks`  
**Upstream:** US2.1–US2.2, US5.1–US5.2, US3.1 (host); FR2–FR4; C2, C7.

```yaml
rules:
  - id: BR3.1
    statement: Creating a task requires authenticated session and non-empty title.
    category: validation
    applies_to: Task.title / POST /api/tasks
    trigger: Create task
    logic: >
      IF no Session THEN 401. IF title empty after trim THEN 422 and create no Task.
      ELSE create Task with status pending for session userId.
    violation_behaviour: Anonymous create or blank title fails AC2.1.1.
    source: AC2.1.1 / C2

  - id: BR3.2
    statement: Overdue means pending with dueDate before start of today UTC.
    category: calculation
    applies_to: Task list projection
    trigger: List or display tasks
    logic: >
      IF status is pending AND dueDate is set AND dueDate < start of today (UTC)
      THEN mark overdue in the response/UI. Do not store overdue as status.
    violation_behaviour: Wrong overdue marking fails AC2.1.2.
    source: AC2.1.2 / FR2

  - id: BR3.3
    statement: Empty task list is a success empty state, not an error.
    category: policy
    applies_to: GET /api/tasks / Tasks UI
    trigger: Authenticated user with zero tasks for the authorized subject
    logic: >
      IF authorized list is empty THEN return [] / empty UI (not 404/500).
    violation_behaviour: Treating empty as error fails AC2.1.3.
    source: AC2.1.3

  - id: BR3.4
    statement: Owner may edit title and dueDate on their pending task.
    category: authorization
    applies_to: PATCH /api/tasks/{id}
    trigger: Edit title/dueDate
    logic: >
      IF actor owns Task THEN allow update of title/dueDate. ELSE 403.
      Manager may not mutate reportee tasks this release.
    violation_behaviour: Peer/manager edit fails AC2.2.1 / US5.1 view-only.
    source: AC2.2.1 / C2 / C7

  - id: BR3.5
    statement: Completing a task sets status completed and completedAt.
    category: policy
    applies_to: POST /api/tasks/{id}/complete
    trigger: Complete action by owner
    logic: >
      IF actor owns Task AND status pending THEN set status=completed,
      completedAt=now. ELSE 403 or no-op as appropriate.
    violation_behaviour: Missing completedAt fails AC2.2.2.
    source: AC2.2.2 / C2

  - id: BR3.6
    statement: Owner may delete their task; it disappears from lists and APIs.
    category: authorization
    applies_to: DELETE /api/tasks/{id}
    trigger: Delete by owner
    logic: >
      IF actor owns Task THEN delete row (204). ELSE 403.
    violation_behaviour: Soft-visible deleted tasks fail AC2.2.3.
    source: AC2.2.3 / C2

  - id: BR3.7
    statement: Every user-scoped task read/write calls C7 authorize before data access.
    category: authorization
    applies_to: All task APIs
    trigger: Request with optional subjectUserId / task ownership check
    logic: >
      List/read for subject: authorize(actor, subject, read).
      Create always for self (session user).
      Mutate/complete/delete: authorize(actor, task.ownerId, mutate) — only self
      allows mutate this release (manager read-only).
      IF authorize denies THEN 403 and no task payload.
    violation_behaviour: Open userId override fails AC5.2.1 / FR4.2 / C7.
    source: AC5.1.1 / AC5.1.3 / AC5.2.1 / FR4 / C7

  - id: BR3.8
    statement: Manager reportee picker uses Foundation reportees only (may be empty).
    category: constraint
    applies_to: Tasks UI header picker
    trigger: Manager opens picker
    logic: >
      Populate picker from GET /api/org/reportees (U2). Never /api/users full directory.
      Zero reportees → empty picker state (AC5.1.2 UI). Non-managers do not select
      arbitrary peers (AC5.2.2).
    violation_behaviour: Full user directory in picker fails US5.2 foundation+UI contract.
    source: AC5.1.2 / AC5.2.2 / C1

  - id: BR3.9
    statement: Reminder banner slot is hosted on tasks UI; data owned by U4.
    category: policy
    applies_to: S2 Tasks screen
    trigger: Render tasks experience
    logic: >
      Tasks page may render a banner region fed by U4 reminder projection API.
      U3 does not own ReminderRun or digest send.
    violation_behaviour: Implementing digest send in U3 violates unit boundaries.
    source: US3.1 / unit-of-work
```

## Rules summary

| ID | Category | Statement |
|----|----------|-----------|
| BR3.1–BR3.3 | validation/calc/policy | Create, overdue, empty list |
| BR3.4–BR3.6 | authz/policy | Edit, complete, delete (owner) |
| BR3.7–BR3.8 | authorization/constraint | C7 gate + reportees picker |
| BR3.9 | policy | Reminder banner hand-off to U4 |
