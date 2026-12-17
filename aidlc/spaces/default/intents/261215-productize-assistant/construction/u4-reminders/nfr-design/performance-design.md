# Performance Design — u4-reminders

**Upstream:** `performance-requirements.md` (NFR1.1–NFR1.5), `tech-stack-decisions.md`, C3, C7, C8, C9.  
**Note:** U4’s **NFR1.x** IDs mean reminder/digest operability (GET latency, send timing), not the U7 `/health` endpoint (inception NFR1 health clause → **u7-ops**).

## Strategy

Keep in-app GET to **session + authorize + C8 projection**. Keep digest to **per-user C8 pending check → send → ReminderRun**, with day-idempotency skip before send.

| NFR ID | Design approach |
|--------|-----------------|
| NFR1.1 | Thin `GET /api/reminders`: authorize self, C8 pending/overdue helpers, map `{ taskId, title, overdue }`; p95 ≤ 500 ms. |
| NFR1.2 | Cross-user GET: C7 manager read then same C8 path; budget ≤ 600 ms. |
| NFR1.3 | No second overdue calculator — reuse C8 / start-of-today UTC semantics (BR4.4). |
| NFR1.4 | Per-user send: injectable `EmailSender` + single ReminderRun insert after success; mock ≤ 200 ms; live transport ≤ 3 s. |
| NFR1.5 | `runDailyDigest` loops users sequentially (or small concurrency); ≤ 50 pending-digest users in ≤ 3 min on pilot host. |

## Caching

| Layer | Use |
|-------|-----|
| In-app GET | No Redis/CDN (NFR5); C8 query per request at pilot volume. |
| Digest idempotency | ReminderRun existence for user + UTC day — not a cache, durable skip. |
| authorize | Rely on U2; no cross-request authz cache. |

## Budgets

- Self reminder GET p95 ≤ 500 ms (NFR1.1).
- Manager reportee GET p95 ≤ 600 ms (NFR1.2).
- Per-user digest send p95 ≤ 3 s live / ≤ 200 ms mock (NFR1.4).
- Full pilot digest ≤ 3 min for ≤ 50 users (NFR1.5).
