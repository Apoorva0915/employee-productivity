# Business Rules — u5-digest-worker

**Unit:** U5 `u5-digest-worker`  
**Upstream:** US3.2; FR2.2 / NFR4; C6, C9.

```yaml
rules:
  - id: BR5.1
    statement: Digest job POST requires a valid job token; end-user session alone is never enough.
    category: authorization
    applies_to: POST /api/jobs/digest
    trigger: Scheduler or client calls the digest job endpoint
    logic: >
      IF X-Job-Token header is missing or does not match the env-configured service
      credential THEN reject with 401 or 403 problem+json and do not call C9.
      An authenticated employee session without the job token MUST be forbidden (AC3.2.3).
    violation_behaviour: Blast email reachable by normal employees fails AC3.2.3 / NFR4.
    source: AC3.2.3 / C6 / NFR4

  - id: BR5.2
    statement: Job token comes from environment; never hardcoded in source.
    category: constraint
    applies_to: Job token verification
    trigger: Validating X-Job-Token
    logic: >
      Compare presented token to env (e.g. DIGEST_JOB_TOKEN / JOB_TOKEN).
      Never embed the expected secret in source or client bundles.
    violation_behaviour: Hardcoded secrets fail NFR4.
    source: NFR4 / C6

  - id: BR5.3
    statement: After privilege check, U5 delegates send/audit entirely to C9 runDailyDigest.
    category: policy
    applies_to: Privileged job handler
    trigger: Token validated
    logic: >
      Call runDailyDigest({ triggeredAt: now ISO, jobId? }) from U4.
      Do not reimplement per-user pending checks, email send, or ReminderRun writes in U5.
      Map C9 Result to C6 response { sent, skipped } (202) or problem+json on hard failure.
    violation_behaviour: Duplicate digest logic drifts from u4-reminders C9 behaviour.
    source: C9 / unit-of-work

  - id: BR5.4
    statement: Schedule intent is daily at 09:00 UTC; U5 exposes the entrypoint the scheduler calls.
    category: policy
    applies_to: Ops / cron wiring
    trigger: Pilot scheduling
    logic: >
      Product intent: one daily run at 09:00 UTC (US3.2 / AC3.2.1).
      U5 does not own the OS cron/CloudWatch rule itself this release — it owns the
      secured HTTP (or equivalent) entry the scheduler invokes with the job token.
    violation_behaviour: Unsecured or employee-callable trigger fails AC3.2.3.
    source: AC3.2.1 / unit-of-work

  - id: BR5.5
    statement: U5 must not expose an open session digest blast path.
    category: constraint
    applies_to: Job HTTP surface
    trigger: Any caller without job token
    logic: >
      No alternate U5 route that runs digests for all users under a normal session.
      Legacy POC blast lived on U4 and is retired; U5 must not recreate it.
    violation_behaviour: AC3.2.3 regression.
    source: AC3.2.3 / C6 ownership rule 6
```

## Rules summary

| ID | Category | Statement |
|----|----------|-----------|
| BR5.1–BR5.2 | authorization/constraint | Job token required; from env |
| BR5.3 | policy | Delegate to C9 only |
| BR5.4–BR5.5 | policy/constraint | 09:00 UTC intent; no session blast |
