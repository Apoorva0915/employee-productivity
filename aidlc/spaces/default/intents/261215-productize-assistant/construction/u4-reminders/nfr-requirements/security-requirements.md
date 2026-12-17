# Security Requirements — u4-reminders

**Upstream:** `functional-spec.md`, `rules.md` (BR4.1–BR4.10), `requirements.md` (NFR4, FR4), C3, C7, C8, C9.

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR4.1 | In-app reminder GET shall require an authenticated session. | Missing/invalid session → 401 problem+json; no items (BR4.1, C3). | NFR4, FR4, C3 |
| NFR4.2 | Every user-scoped reminder read shall call C7 `authorize` before C8. | `authorize({ actorUserId, targetUserId: subject, action: "read" })`; denied → 403 and empty body (BR4.2). | NFR4, FR4, C7, AC5.1.1 |
| NFR4.3 | Denied authorize shall not leak another user’s task titles. | 403 problem details without `items` / titles (BR4.2). | NFR4, AC5.1.3 |
| NFR4.4 | Ordinary employees must not trigger blast digests via U4 HTTP. | Remove or permanently 403 session callers on legacy `POST /api/reminders/digest`; send only via C9 for U5 (BR4.7). | NFR4, AC3.2.3, C9 |
| NFR4.5 | C9 `runDailyDigest` shall assume the caller already passed job privilege. | No employee-session re-check inside the library; U5 owns job auth (BR4.8). Document trusted in-process caller. | NFR4, C9, C6 |
| NFR4.6 | ReminderRun audit shall not store secrets. | `payloadSummary` = short pending-title summary only; never SESSION_SECRET, tokens, or mail credentials (BR4.9). | NFR4, BR4.9 |
| NFR4.7 | Digest email credentials shall come from environment / secrets config. | No hardcoded SMTP/API keys in source; transport config via env (NFR4 secrets clause). | NFR4, BR4.6 |
| NFR4.8 | Reminder/digest paths shall not log full title dumps or PII at info in production request/job spam. | Structured U7 logs with counts / userId hashes or ids as needed; avoid dumping every title at info for all users. | NFR4, NFR1 |
| NFR4.9 | Task data for reminders shall come only through C8. | No Prisma `Task` bypass in U4 services (functional-spec / C8). | NFR4, C8, FR4 |

## Threat considerations

| Threat | Mitigation |
|--------|------------|
| Open `userId` / `subjectUserId` on in-app GET | NFR4.1–NFR4.3 session + C7 |
| Authenticated employee mass-email blast | NFR4.4 retire/403 digest HTTP |
| Calling C9 from untrusted HTTP | NFR4.5 — only U5 after C6; no open route |
| Secrets in ReminderRun / logs | NFR4.6–NFR4.8 |
| Task store bypass | NFR4.9 C8-only |

## Not owned by U4

- SESSION_SECRET, password hash, OIDC, lockout — **u2-foundation**
- Job HTTP privilege / cron secret — **u5-digest-worker**
- Health / logger implementation — **u7-ops**
- Task mutate authorize — **u3-tasks**
