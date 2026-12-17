# Reliability Requirements — u4-reminders

**Upstream:** `functional-spec.md` (WF1–WF3), `rules.md`, `requirements.md` (NFR1, NFR5), C3, C9.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.6 | DB errors on reminder GET shall return problem details, not crash the process. | Caught Prisma/DB errors → 5xx problem JSON; process continues. | Fault injection / mock. | NFR1, Construction Error Handling |
| NFR1.7 | Empty authorized pending set is success, not failure. | `GET /api/reminders` → 200 `{ items: [] }` (BR4.3); never 404 for “no reminders”. | API test. | BR4.3, AC3.1.2 |
| NFR1.8 | Digest shall skip users with zero pending tasks without writing ReminderRun. | No email and no audit row (BR4.5 / AC3.2.2). | Unit test. | BR4.5, C9 |
| NFR1.9 | ReminderRun shall be created only after a successful send attempt path. | Failed transport → no ReminderRun for that user; retry may send once (BR4.10). | Unit test with failing sender. | BR4.5, BR4.10, C9 |
| NFR1.10 | Duplicate job for the same UTC day shall not unbounded double-send. | Skip when ReminderRun(email) already exists for user on that UTC day (BR4.10). | Unit test. | BR4.10, C9 |
| NFR1.11 | Per-user send failure shall not abort the whole digest loop. | Catch/log per-user error; continue remaining users; aggregate `{ sent, skipped }` (and failures countable in logs). | Unit test with mixed success/fail. | NFR1, C9 |
| NFR5.4 | Pilot availability posture. | No multi-AZ reminder SLA; single Compose + app process (NFR5). | Affirmed practices. | NFR5 |

## Fault tolerance summary

| Fault | Expected behaviour |
|-------|-------------------|
| DB down during GET | 5xx problem; process up |
| Unauthorized subjectUserId | 403; no items |
| Empty pending set | 200 `{ items: [] }` |
| Email transport down mid-job | Skip ReminderRun for failed user; continue others |
| Retrigger same UTC day | Skip already-sent users (BR4.10) |
