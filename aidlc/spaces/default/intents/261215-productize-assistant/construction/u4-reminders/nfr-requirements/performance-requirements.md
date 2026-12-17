# Performance Requirements — u4-reminders

**Upstream:** `functional-spec.md` (WF1–WF3), `rules.md` (BR4.1–BR4.10), `requirements.md` (NFR1, NFR5), C3, C7, C8, C9.  
**Unit kind:** service — In-app reminder HTTP (C3) + digest send library (C9) + ReminderRun audit.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.1 | In-app reminder GET (self) shall feel interactive on the pilot host. | p95 **≤ 500 ms** for `GET /api/reminders` (no subject) including session + authorize self + C8 pending/overdue projection, pilot-scale rows. | Timed Vitest / curl against running app + Compose Postgres. | NFR1, US3.1, C3 |
| NFR1.2 | Cross-user reminder GET (manager → reportee) shall stay within the interactive band after authorize. | p95 **≤ 600 ms** for `GET /api/reminders?subjectUserId=…` when authorize allows (includes C7 lookup + C8). | API timing with seeded ManagerReportee. | NFR1, US5.1, C7 |
| NFR1.3 | Reminder projection shall not add a second Task overdue rule or extra full-table scan. | Map overdue via C8 `listPendingOverdue` / same start-of-today UTC semantics (BR4.4); no parallel overdue calculator. | Code review / unit test of mapper. | NFR1, BR4.4, C8 |
| NFR1.4 | Per-user digest send (email + ReminderRun insert) shall complete in a bounded window on the pilot host. | p95 **≤ 3 s** per user with pending tasks when the configured transport is reachable (mock transport in unit tests: **≤ 200 ms** excluding network). | Unit timing with injectable sender; optional live smoke. | NFR1, BR4.5–BR4.6, C9 |
| NFR1.5 | Full `runDailyDigest` over the pilot user set shall remain acceptable for a daily job. | Complete for **≤ 50** users with pending digests in **≤ 3 min** wall time on pilot host (sequential or lightly concurrent sends). | Integration / job timing note; Vitest with mock sender for loop correctness. | NFR1, NFR5, C9, US3.2 |

## Out of scope

- Privileged job HTTP latency / cron auth — **u5-digest-worker** (C6)
- Task CRUD / C8 helper internal budgets (already set) — **u3-tasks**
- Auth/login p95 — **u2-foundation**
- Health probe budget — **u7-ops**
