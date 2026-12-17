# Code Summary — u4-reminders

**Unit:** U4 `u4-reminders`  
**Stage:** code-generation  
**Methodology:** test-after

## What changed

- **C3 `GET /api/reminders`:** Session + C7 `authorizeForSubject` (read) before projecting items; query param `subjectUserId` (defaults to session user). Response `{ items: [{ taskId, title, overdue }] }`.
- **`/api/reminders/in-app`:** Cutover alias delegating to the same handler (no open `userId`).
- **Legacy blast removed:** `POST /api/reminders/digest` route deleted; digest only via exported C9 `runDailyDigest`.
- **C8 projector:** `projectInAppReminders` uses `listTasksForUser` + `listPendingOverdue` only.
- **C9 digest:** `runDailyDigest({ triggeredAt, jobId? })` → `{ sent, skipped }`; skips zero-pending and UTC-day idempotent email runs; `ReminderRun` created only after successful send.
- **EmailPort:** Env `SMTP_*` drives a minimal built-in SMTP client; `setEmailSender` for tests; mock log when SMTP env unset.
- **U3 host:** Tasks page banner fetch uses `/api/reminders?subjectUserId=`.
- **Prisma:** Additive index on `reminder_runs (user_id, channel, ran_at)` for day lookup.

## Files touched

| Area | Paths |
|------|--------|
| API | `src/app/api/reminders/route.ts`, `in-app/route.ts`, deleted `digest/route.ts`, `route.test.ts`, `src/app/api/api.test.ts` |
| Library | `src/lib/reminders/service.ts`, `projector.ts`, `gate.ts`, `http.ts`, `src/lib/email/service.ts`, `smtp.ts` |
| UI | `src/app/tasks/page.tsx`, `src/components/ReminderBanner.tsx` |
| Tests | `service.test.ts`, `projector.test.ts`, `gate.test.ts`, `email/service.test.ts`, `page.reminders.test.ts`, `ReminderBanner.component.test.tsx` |
| Data | `prisma/schema.prisma`, `prisma/migrations/20251217000000_u4_reminder_run_day_index/migration.sql` |

## Tests run

```text
npx vitest run src/lib/reminders src/lib/email src/app/api/reminders src/app/api/api.test.ts
→ 6 files, 35 passed

npm test
→ 31 files, 120 passed
```

## Decisions

- Reused U3 `authorizeForSubject` from `src/lib/tasks/gate.ts` instead of duplicating C7 wiring.
- SMTP implemented without adding `nodemailer` (plan did not name extra packages); suitable for MailHog-style relays on port 1025.
- Per-user digest failures log via `console.error` JSON until U7 structured logger owns digest events.

## Deviations / blockers

- **`npm run lint`:** Next.js 15 opened an interactive ESLint setup prompt (no existing eslint config in repo); lint not executed non-interactively.
- **`npx prisma generate`:** EPERM renaming query engine on Windows during this session; Vitest used existing generated client. Run `npx prisma generate` locally after pulling migration.
- **User-owned files:** `.env.example` unchanged (SMTP vars already documented). `prisma/schema.prisma` received only the approved additive `@@index` for idempotency lookups.