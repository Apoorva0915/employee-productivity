# Security Requirements — u6-summaries

**Upstream:** `security` FD rules BR6.1–BR6.7, `requirements.md` (NFR4), C4, C7, C8.

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR4.1 | Summary GET shall require authenticated session. | Missing session → 401 problem+json; no summary (BR6.1). | NFR4, C4 |
| NFR4.2 | Every user-scoped summary read shall call C7 `authorize` before C8. | `authorize(…, read)`; denied → 403 empty (BR6.2). | NFR4, C7, AC5.1.1 |
| NFR4.3 | Denied authorize shall not leak another user’s titles or counts. | 403 problem details without summary payload. | NFR4 |
| NFR4.4 | Query param shall be `subjectUserId` (not open `userId`). | Productized C4 paths reject/ignore open `userId` (BR6.6). | NFR4, C4 |
| NFR4.5 | Task data only via C8. | No Prisma `Task` in U6 services (BR6.4). | NFR4, C8 |
| NFR4.6 | Bedrock/AWS credentials from environment only. | No hardcoded keys (BR6.7). | NFR4 |
| NFR4.7 | Logs shall not dump full task title lists at info for every request. | Structured logs with counts / error flags; avoid PII spam. | NFR4, NFR1 |

## Threat considerations

| Threat | Mitigation |
|--------|------------|
| Open `userId` | NFR4.1–NFR4.4 session + C7 + subjectUserId |
| Task store bypass | NFR4.5 C8-only |
| Credential leak | NFR4.6 env secrets |

## Not owned by U6

- SESSION_SECRET, OIDC — **u2-foundation**
- Digest blast privilege — **u4/u5**
- Health / logger impl — **u7-ops**
