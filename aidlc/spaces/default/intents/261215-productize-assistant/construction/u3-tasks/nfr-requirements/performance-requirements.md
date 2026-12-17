# Performance Requirements — u3-tasks

**Upstream:** `functional-spec.md` (WF1–WF4), `rules.md` (BR3.1–BR3.9), `requirements.md` (NFR1, NFR5), C2, C7, C8.  
**Unit kind:** service — TaskManagement HTTP + UI + C8 query helpers.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.1 | Task list (self) shall feel interactive on the pilot host. | p95 **≤ 500 ms** for `GET /api/tasks` (no subject) including authorize self + Prisma list + overdue projection, pilot-scale rows. | Timed Vitest / curl against running app + Compose Postgres. | NFR1, FR1.3, US2.1 |
| NFR1.2 | Cross-user list (manager → reportee) shall stay within the same interactive band after authorize. | p95 **≤ 600 ms** for `GET /api/tasks?subjectUserId=…` when authorize allows (includes C7 lookup + list). | API timing with seeded ManagerReportee. | NFR1, US5.1, C7 |
| NFR1.3 | Create / patch / complete / delete shall remain snappy for owner mutations. | p95 **≤ 500 ms** each for `POST /api/tasks`, `PATCH /api/tasks/{id}`, `POST …/complete`, `DELETE /api/tasks/{id}` on pilot host. | Timed API tests. | NFR1, US2.1–US2.2 |
| NFR1.4 | Overdue projection shall not add a second DB round-trip. | Derive `overdue` in-process from status + dueDate vs start-of-today UTC (BR3.2); no overdue status column scan. | Code review / unit test of projector. | NFR1, BR3.2 |
| NFR1.5 | C8 helpers (`listTasksForUser`, `listPendingOverdue`) shall be suitable for in-process U4/U6 calls. | p95 **≤ 400 ms** for either helper at pilot volumes when caller already authorized. | Unit timing with Prisma. | NFR1, C8 |

## Out of scope

- Auth/login p95 — **u2-foundation**
- Health probe budget — **u7-ops**
- Digest job / email send latency — **u4-reminders** / **u5-digest-worker**
- CDN / edge caching — not in this release (NFR5)
