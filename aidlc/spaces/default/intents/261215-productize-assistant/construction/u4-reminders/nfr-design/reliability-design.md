# Reliability Design — u4-reminders

**Upstream:** `reliability-requirements.md` (NFR1.6–NFR1.11, NFR5.4), BR4.3, BR4.5, BR4.10, C3, C9.

## Failure modes

| Fault | Pattern | Outcome |
|-------|---------|---------|
| DB error on reminder GET | Catch → problem details | HTTP 5xx; process stays up (NFR1.6) |
| Empty authorized pending | Success empty | 200 `{ items: [] }` (NFR1.7 / BR4.3) |
| Zero pending on digest | Skip | No email, no ReminderRun (NFR1.8 / BR4.5) |
| Email transport fail | Fail before audit | No ReminderRun; retry may send once (NFR1.9 / BR4.10) |
| Same UTC day rematch | Idempotent skip | Skip if ReminderRun(email) exists for user/day (NFR1.10) |
| Per-user send error mid-loop | Isolate | Log warn; continue remaining users; aggregate counts (NFR1.11) |
| Pilot single host down | Outside Unit | NFR5.4 — no multi-AZ SLA |

## Consistency

- ReminderRun is append-only audit created **only after** successful send path.
- In-app items are projections — no ReminderRun required for banner.
- Idempotency key is logical: `(userId, channel=email, UTC calendar day of triggeredAt)`.
