# Security Requirements — u3-tasks

**Upstream:** `functional-spec.md`, `rules.md` (BR3.1–BR3.9), `requirements.md` (NFR4, FR4), C2, C7, C8.  
**Unit kind:** service — TaskManagement APIs, tasks UI, C8 exports.

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR4.1 | Every task HTTP handler shall require an authenticated session. | Missing/invalid session → 401; no task payload (BR3.1). | NFR4, FR4, C2 |
| NFR4.2 | Every user-scoped task read/write shall call C7 `authorize` before data access. | List/read: `authorize({ actorUserId, targetUserId: subject, action: "read" })`. Mutate/complete/delete: `authorize(…, action: "mutate")` against task owner — self only this release; manager read-only; peers forbidden (BR3.7). | NFR4, FR4, C7, AC5.2.1 |
| NFR4.3 | Create shall always bind ownership to the session user. | Ignore client-supplied owner/userId; Task.userId = session userId. | NFR4, BR3.1, C2 |
| NFR4.4 | Manager may read reportee tasks only; never mutate. | Cross-user PATCH/complete/DELETE → 403 even when manager–reportee link exists (BR3.4–BR3.6, US5.1 view-only). | NFR4, US5.1, C7 |
| NFR4.5 | Denied authorize shall return 403 with no task rows or titles. | Problem details without leaking another user’s task content (BR3.7). | NFR4, AC5.1.3 |
| NFR4.6 | Reportee picker shall use U2 `GET /api/org/reportees` only — never a full user directory. | UI populates from reportees API; empty reportees → empty state (BR3.8). | NFR4, AC5.2.2, C1 |
| NFR4.7 | C8 consumers shall not bypass authorization. | Document and enforce: callers authorize via C7 before `listTasksForUser` / `listPendingOverdue`; helpers assume a trusted in-process caller for an already-authorized subject and still scope queries by `userId`. | NFR4, C8 |
| NFR4.8 | Task APIs shall not log task titles or PII at info in production paths that dump request bodies. | Use U7 structured logger without dumping full task payloads; no secrets (none owned by U3 beyond session cookie handled by U2). | NFR4, NFR1 |
| NFR4.9 | Digest mass-email / job privilege is not owned by U3. | NFR4 digest clause → **u5-digest-worker** (C6); U3 only hosts reminder banner slot (BR3.9 → U4). | NFR4, unit-of-work |

## Threat considerations

| Threat | Mitigation |
|--------|------------|
| Open `subjectUserId` / owner override | NFR4.2–NFR4.3 C7 + bind create to session |
| Manager privilege escalation to edit | NFR4.4 mutate deny |
| Peer enumeration via task list | NFR4.2 / NFR4.5 403 empty |
| Full directory in picker | NFR4.6 reportees-only |
| C8 Prisma bypass by feature Units | NFR4.7 caller authorize + userId scope |

## Not owned by U3

- SESSION_SECRET, password hash, OIDC, lockout — **u2-foundation**
- Health / logger implementation — **u7-ops**
- Digest trigger privilege — **u5-digest-worker**
- Reminder projection computation — **u4-reminders**
