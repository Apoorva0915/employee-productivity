# Business Rules — u6-summaries

**Unit:** U6 `u6-summaries`  
**Upstream:** US4.1, US5.1 (summary views); FR; C4, C7, C8.

```yaml
rules:
  - id: BR6.1
    statement: Summary GET requires authenticated session.
    category: authorization
    applies_to: GET /api/summaries/daily, GET /api/summaries/weekly
    trigger: Browser requests a summary
    logic: >
      IF no Session THEN 401 with RFC 7807 problem+json (C4); no summary body.
    violation_behaviour: Anonymous access fails AC4.1.1 host contract.
    source: C4 / FR4

  - id: BR6.2
    statement: Cross-user summary reads call C7 authorize before C8 / aggregation.
    category: authorization
    applies_to: GET ...?subjectUserId=
    trigger: Manager or self loads summary for a subject
    logic: >
      subject = subjectUserId OR session userId.
      authorize(actor, subject, read). IF denied THEN 403 and no summary payload.
      IF allowed THEN aggregate via C8 for subject (no Prisma Task bypass).
    violation_behaviour: Open userId override fails AC5.1.1 / FR4.2.
    source: AC5.1.1 / C7 / C8

  - id: BR6.3
    statement: Zero-activity window still returns success with zero counts.
    category: policy
    applies_to: Summary response
    trigger: Authorized subject with no completed/pending in window
    logic: >
      Return 200 with completedCount=0, pendingCount=0, overdueCount=0.
      Narrative may be omitted, null, or a short empty-state phrase; page must not hard-fail.
    violation_behaviour: Treating empty as 404/500 fails empty-window AC (US review R-04).
    source: US4.1 / AC4.1.1

  - id: BR6.4
    statement: Counts use C8 task data and same overdue rule as tasks.
    category: calculation
    applies_to: completedCount, pendingCount, overdueCount
    trigger: Building WorkSummary
    logic: >
      Aggregate from C8 listTasksForUser (and overdue via listPendingOverdue / start-of-today UTC).
      Do not invent a second overdue rule or scan Task via Prisma in U6.
    violation_behaviour: Drift from Task overdue fails consistency with U3/U4.
    source: AC4.1.1 / C8 / U3 overdue semantics

  - id: BR6.5
    statement: Bedrock success attaches narrative; failure degrades gracefully.
    category: policy
    applies_to: narrative, bedrockError
    trigger: After counts computed
    logic: >
      IF Bedrock/LangGraph succeeds THEN narrative = short text; bedrockError = false.
      IF Bedrock fails THEN keep counts; narrative null/omitted; bedrockError = true;
      UI shows fixed error banner; HTTP still 200 (AC4.1.3).
    violation_behaviour: Hard 5xx on Bedrock fail fails AC4.1.3.
    source: AC4.1.2 / AC4.1.3 / unit-of-work

  - id: BR6.6
    statement: Summary APIs use subjectUserId query param (not open userId).
    category: constraint
    applies_to: C4 query parameters
    trigger: Client requests another user’s summary
    logic: >
      Accept subjectUserId only; ignore or reject legacy open userId for productized C4.
    violation_behaviour: Open userId bypasses naming consistency with C2/C3.
    source: C4 / NFR4

  - id: BR6.7
    statement: Bedrock credentials come from environment; never hardcoded.
    category: constraint
    applies_to: Bedrock / LangGraph client
    trigger: Calling narrative generation
    logic: >
      Use env-configured region/model/credentials (existing BEDROCK_* / AWS_*).
      No secrets in source or summary audit fields (none persisted this Unit).
    violation_behaviour: Hardcoded keys fail NFR4.
    source: NFR4 / NFR3
```

## Rules summary

| ID | Category | Statement |
|----|----------|-----------|
| BR6.1–BR6.2 | authorization | Session + C7 before C8 |
| BR6.3–BR6.4 | policy/calc | Zero counts OK; C8 + shared overdue |
| BR6.5–BR6.7 | policy/constraint | Bedrock fallback; subjectUserId; env secrets |
