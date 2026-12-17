# Business Rules — u4-reminders

**Unit:** U4 `u4-reminders`  
**Upstream:** US3.1–US3.2, US5.1 (reminder views); FR; C3, C7, C8, C9.

```yaml
rules:
  - id: BR4.1
    statement: In-app reminder GET requires authenticated session.
    category: authorization
    applies_to: GET /api/reminders
    trigger: Browser requests reminder projection
    logic: >
      IF no Session THEN 401 with RFC 7807 problem+json (C3); no reminder items.
    violation_behaviour: Anonymous access fails AC3.1.1 host contract.
    source: C3 / FR4

  - id: BR4.2
    statement: Cross-user reminder reads call C7 authorize before C8.
    category: authorization
    applies_to: GET /api/reminders?subjectUserId=
    trigger: Manager or self loads banner for a subject
    logic: >
      subject = subjectUserId OR session userId.
      authorize(actor, subject, read). IF denied THEN 403 and no items.
      IF allowed THEN load via C8 listTasksForUser / listPendingOverdue for subject.
    violation_behaviour: Open userId override fails AC5.1.1 / FR4.2.
    source: AC5.1.1 / C7 / C8

  - id: BR4.3
    statement: Empty pending set yields empty items (no banner), not an error.
    category: policy
    applies_to: GET /api/reminders response
    trigger: Authorized subject with zero pending tasks
    logic: >
      IF C8 pending list is empty THEN 200 { items: [] }.
      Host UI (U3) hides banner when items empty (AC3.1.2).
    violation_behaviour: Treating empty as 404/500 fails AC3.1.2.
    source: AC3.1.2 / C3

  - id: BR4.4
    statement: Reminder items expose taskId, title, overdue from C8 pending/overdue helpers.
    category: calculation
    applies_to: InAppReminderItem projection
    trigger: Building C3 response
    logic: >
      Map pending tasks; overdue true when pending and dueDate before start of today UTC
      (same C8 listPendingOverdue / Task overdue semantics). Do not invent a second overdue rule.
    violation_behaviour: Drift from Task overdue fails AC3.1.1 consistency.
    source: AC3.1.1 / C8

  - id: BR4.5
    statement: Digest send skips users with zero pending tasks (no email, no ReminderRun).
    category: policy
    applies_to: runDailyDigest / email path
    trigger: Digest job invokes C9
    logic: >
      FOR each user: IF pending count = 0 THEN skip (no email, no ReminderRun).
      ELSE send real email with pending titles and create ReminderRun(channel=email).
    violation_behaviour: Emailing empty digests fails AC3.2.2.
    source: AC3.2.1 / AC3.2.2 / C9

  - id: BR4.6
    statement: Digest email uses a real mail path (not console-only).
    category: constraint
    applies_to: sendDigestEmail
    trigger: Sending a digest
    logic: >
      Deliver via configured email transport (env credentials). Console-only is not sufficient.
    violation_behaviour: Console-only fails unit-of-work U4 notes / FR digests.
    source: unit-of-work / NFR3

  - id: BR4.7
    statement: Ordinary employees must not trigger blast digests via U4 HTTP.
    category: authorization
    applies_to: POST /api/reminders/digest (legacy POC route)
    trigger: Authenticated non-job caller hits a digest HTTP route
    logic: >
      Productized digest schedule/auth lives in U5 (secured worker).
      U4 exposes send only via C9 runDailyDigest in-process for U5.
      Delete or permanently 403 the legacy POST /api/reminders/digest for session callers
      (release decision: remove the route if unused by U5; otherwise 403 for non-job auth).
    violation_behaviour: Open blast fails AC3.2.3 / NFR4 digest clause.
    source: AC3.2.3 / NFR4 / C9 / unit-of-work

  - id: BR4.8
    statement: C9 callers invoke runDailyDigest after their own privilege check.
    category: authorization
    applies_to: runDailyDigest export
    trigger: U5 worker runs job
    logic: >
      Export runDailyDigest({ triggeredAt, jobId? }) per C9.
      U5 authorizes the job; U4 implements send loop + ReminderRun writes.
      U4 does not re-check employee session for job privilege.
    violation_behaviour: Missing export breaks U5 integration.
    source: C9 / US3.2

  - id: BR4.9
    statement: ReminderRun payloadSummary must not include secrets or password material.
    category: policy
    applies_to: ReminderRun.payloadSummary
    trigger: Persist audit row
    logic: >
      Store short title summary only; never SESSION_SECRET, tokens, or email credentials.
    violation_behaviour: Secret in audit fails NFR4 log/audit hygiene.
    source: NFR4

  - id: BR4.10
    statement: Digest send is best-effort idempotent by UTC calendar day.
    category: policy
    applies_to: runDailyDigest
    trigger: Duplicate or retried job for the same UTC day
    logic: >
      Prefer skip send when a ReminderRun(channel=email) already exists for that
      user on the same UTC calendar day as triggeredAt (C9 best-effort idempotency).
      Retries after a failed send with no ReminderRun may send once.
    violation_behaviour: Unbounded double-send on every retry fails C9 notes.
    source: C9
```

## Rules summary

| ID | Category | Statement |
|----|----------|-----------|
| BR4.1–BR4.4 | authz/calc/policy | In-app C3 projection + authorize + empty |
| BR4.5–BR4.6 | policy/constraint | Digest skip empty; real email |
| BR4.7–BR4.8 | authorization | No employee blast; C9 for U5 |
| BR4.9–BR4.10 | policy | ReminderRun audit hygiene; day idempotency |
