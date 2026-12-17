# Entities — u5-digest-worker

**Unit:** U5 `u5-digest-worker` (kind: service)  
**Upstream:** `unit-of-work.md`, `stories.md` (US3.2), `requirements.md`, `components.md` (ReminderDigest job entrypoint), `contract-summary.md` (C6, C9).

Owns **no persistent domain entities**. ReminderRun and email send live in U4; User/Session in U2. This Unit owns the privileged job HTTP edge and its env job-token configuration only.

```yaml
entities: []
notes: >
  DigestJobInvocation is a transient request context (triggeredAt, optional jobId,
  auth via X-Job-Token), not a stored aggregate. ReminderRun audit rows are created
  only inside U4 runDailyDigest (C9).
```

## Summary

| Name | Persistence | Owner |
|------|-------------|-------|
| (none) | — | — |
| ReminderRun (referenced) | PostgreSQL | u4-reminders |
| Job token (config) | Host env | Ops / this Unit consumes |
