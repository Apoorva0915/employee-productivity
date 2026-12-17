# CI/CD Pipeline — u4-reminders

**Upstream:** NFR5 / NFR5.5, team Testing Posture, project Mandated Prettier + `next lint`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `logical-components.md`, `components.md`.  
**Stance:** Full CI/CD and staging-on-merge are **not required** this release. Document local / future-CI path for reminders + digest library (security-design: remove digest route).

## Delivery path (this release)

1. Align C3 `GET /api/reminders` (session + C7 + `subjectUserId`); if keeping POC `/api/reminders/in-app` briefly, same controls — never open `userId`.
2. ReminderProjector via C8 only; map `{ taskId, title, overdue }` with C8 overdue semantics.
3. Export C9 `runDailyDigest`; ReminderRun only after successful send; UTC-day idempotency (BR4.10).
4. Wire EmailPort to env SMTP (injectable sender for tests); no console-only production path.
5. **Delete** `POST /api/reminders/digest` and update tests (NFR4.4).
6. Add/adjust Vitest: authorize deny, empty items, skip-empty, idempotency, C9 aggregate, no-blast route.
7. Run Prettier (once configured) on touched TS.
8. Run `next lint` / `npm run lint`.
9. Run `npm test` (reminder suite + existing suite green).
10. Manual smoke: banner GET self/manager; digest via C9 with mock/SMTP; confirm blast route gone.
11. Merge to `main` via **pull request**.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate | Reminder-specific |
|-------|------|-------------------|
| Install | deps resolve | SMTP client lib only if added |
| Lint | `next lint` green | `/api/reminders` + `src/lib/reminders` + email |
| Format | Prettier check | same |
| Unit test | `npm test` | authorize, empty, digest skip/idempotency, no blast route |
| Build | `npm run build` | Reminder routes; digest route absent |
| Deploy | Manual/local `npm start` + Compose | `DATABASE_URL`, session, `SMTP_*` for real send |
| Smoke | GET reminders + C9 dry-run + `/api/health` | Banner works; blast HTTP gone |

## Deployment strategy

- **Strategy:** In-process with app; digest invoked by U5 after its privilege check — no separate reminder container this release.
- **Rollback:** Revert PR / previous app revision; ReminderRun migrations additive-only.
- **Secrets in CI:** Reuse `DATABASE_URL` / `SESSION_SECRET` / `SMTP_*`; never commit.

## Explicit deferrals

- Hosted SES, SQS digest fan-out, cron/job HTTP (C6) — **u5-digest-worker** + later ops.
- CloudWatch dashboards, staging, WAF — out of this release (NFR5 / Q6).
