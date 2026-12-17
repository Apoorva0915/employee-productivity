# Scalability Requirements — u5-digest-worker

**Upstream:** `functional-spec.md`, `requirements.md` (NFR2, NFR5), C6, C9.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR2.1 | U5 shall not introduce a job-history database this release. | No new job/run tables in U5; audit remains ReminderRun in U4. | Schema / code review. | NFR2, entities.md |
| NFR2.2 | Concurrent duplicate cron hits are acceptable if U4 idempotency holds. | U5 may call C9 more than once; rely on U4 UTC-day skip for duplicate sends. | Contract note / test with double invoke + mocked C9. | NFR2, C9 |
| NFR5.1 | Pilot: single scheduled invoke per day is enough. | No auto-scale worker pool this release. | NFR5 / unit-of-work. | NFR5 |
| NFR5.2 | Packaging may share the Next.js app process or a thin separate entry. | Same codebase; distinct process optional (unit-of-work Separately runnable). | Infra design / codegen. | NFR5, unit-of-work |
