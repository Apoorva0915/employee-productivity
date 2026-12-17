# Security Design — u6-summaries

**Upstream:** `security-requirements.md` (NFR4.1–NFR4.7), `functional-spec.md`, BR6.1–BR6.7, C4, C7, C8.

## Defense in depth

| Layer | U6 control |
|-------|------------|
| Authentication | Session required on daily/weekly GET; 401 problem+json if missing (NFR4.1 / BR6.1). |
| Authorization | Call U2 `authorize(…, read)` before C8 for subject (NFR4.2 / BR6.2). |
| Denial hygiene | 403 problem details with no summary payload / titles / counts (NFR4.3). |
| Query param | **`subjectUserId` only** — stop open `userId` on productized C4 (NFR4.4 / BR6.6). |
| Task store | C8 helpers only — no Prisma `Task` in U6 (NFR4.5 / BR6.4). |
| Secrets | Bedrock/AWS credentials from env only (NFR4.6 / BR6.7). |
| Logs | Structured U7 logs; counts/error flags; no full title dumps at info (NFR4.7). |

## Handler authorize mapping

| Operation | Control | Allow when |
|-----------|---------|------------|
| `GET /api/summaries/daily` (self) | session + authorize read, target = session | authenticated self |
| `GET /api/summaries/daily?subjectUserId=` | session + authorize read, target = subject | self or manager→reportee |
| `GET /api/summaries/weekly` (+ subject) | same as daily | same |

## Threat → control map

| Threat | Control |
|--------|---------|
| Open `userId` / `subjectUserId` | NFR4.1–NFR4.4 session + C7 + subjectUserId |
| Task Prisma bypass | NFR4.5 C8-only |
| Hardcoded AWS keys | NFR4.6 env |
| Title leak on 403 | NFR4.3 empty body |
