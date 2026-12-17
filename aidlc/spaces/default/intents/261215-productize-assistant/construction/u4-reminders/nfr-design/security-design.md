# Security Design — u4-reminders

**Upstream:** `security-requirements.md` (NFR4.1–NFR4.9), `functional-spec.md`, BR4.1–BR4.10, C3, C7, C8, C9.

## Defense in depth

| Layer | U4 control |
|-------|------------|
| Authentication | Session required on in-app reminder GET; 401 problem+json if missing (NFR4.1 / BR4.1). |
| Authorization | Call U2 `authorize(…, read)` before C8 for subject (NFR4.2 / BR4.2). |
| Denial hygiene | 403 problem details with no `items` / titles (NFR4.3). |
| Blast privilege | **Remove** legacy `POST /api/reminders/digest` route this release (NFR4.4 / BR4.7). Digests only via C9 for U5. |
| C9 trust | `runDailyDigest` does not re-check employee session; U5 owns job auth before call (NFR4.5 / BR4.8). |
| Audit hygiene | ReminderRun `payloadSummary` = short titles only (NFR4.6 / BR4.9). |
| Secrets | Mail credentials from env only (NFR4.7); never hardcoded. |
| Logs | Structured U7 logs; no full title dumps at info for all users (NFR4.8). |
| Task store | C8 helpers only — no Prisma `Task` in U4 (NFR4.9). |

## Release default — legacy digest HTTP (R-02)

**Decision:** Delete `src/app/api/reminders/digest/route.ts` (and update tests) rather than keep a 403 stub. U5 will call C9 in-process after C6 privilege; no session HTTP entry remains on U4.

## Handler / export authorize mapping

| Operation | Control | Allow when |
|-----------|---------|------------|
| `GET /api/reminders` (self) | session + authorize read, target = session | authenticated self |
| `GET /api/reminders?subjectUserId=` | session + authorize read, target = subject | self or manager→reportee |
| `runDailyDigest` (C9) | trusted in-process caller (U5) | after U5 job privilege |
| Legacy `POST …/digest` | **removed** | n/a |

## Threat → control map

| Threat | Control |
|--------|---------|
| Open `subjectUserId` / `userId` | NFR4.1–NFR4.3 session + C7 |
| Authenticated employee mass-email | NFR4.4 remove digest route |
| Untrusted HTTP → C9 | NFR4.5 — no open route; U5 only |
| Secrets in ReminderRun / logs | NFR4.6–NFR4.8 |
| Task Prisma bypass | NFR4.9 C8-only |
