# Observability Requirements — u4-reminders

**Upstream:** `functional-spec.md`, `requirements.md` (NFR1, NFR4, NFR5), U7 logging helper, AC7.1.2.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.12 | Reminder GET boundary failures (401/403/5xx) shall emit structured logs via the U7 helper when useful for ops. | JSON with `level`, `message`, `ts`; `requestId` when available; no full title dumps at info (NFR4.8). | Spot-check authorize deny paths. | NFR1, AC7.1.2 |
| NFR1.13 | Digest job shall log aggregate outcome, not per-title spam. | At least one structured event per run with `sent`, `skipped` (and failure count if any); optional per-user warn on send failure without dumping all titles. | Code review / unit assert on logger mock. | NFR1, C9 |
| NFR1.14 | No dedicated reminder metrics backend this release. | Operators use logs + Vitest; no CloudWatch/Prometheus mandate (NFR5). | NFR5. | NFR1, NFR5 |
| NFR5.3 | Alerting. | No automated pager for reminder API or digest failures this release. | NFR5. | NFR5 |

## SLI / SLO (pilot)

| SLI | SLO (pilot) |
|-----|-------------|
| authorize deny returns 403 with no items | 100% under test |
| Empty pending returns `{ items: [] }` not 5xx | 100% under test (BR4.3) |
| Zero-pending user skipped (no email, no ReminderRun) | 100% under test (BR4.5) |
| Same-UTC-day rematch skips second send | 100% under test (BR4.10) |

## Out of scope

- Health endpoint — **u7-ops**
- Cron/job HTTP access logs — **u5-digest-worker**
- Distributed tracing — deferred beyond pilot
