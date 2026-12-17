# Security Design — u3-tasks

**Upstream:** `security-requirements.md` (NFR4.1–NFR4.9), `functional-spec.md`, BR3.1–BR3.9, C2, C7, C8.

## Defense in depth

| Layer | U3 control |
|-------|------------|
| Authentication | Session required on every task HTTP route; 401 if missing (NFR4.1). Session crypto owned by U2. |
| Authorization | Call U2 `authorize` before any subject-scoped read or owner-scoped mutate (NFR4.2 / BR3.7). |
| Ownership bind | Create ignores client owner; `Task.userId = session.userId` (NFR4.3). |
| Manager posture | Read allowed for reportees; mutate/complete/delete always denied for non-owners (NFR4.4). |
| Denial hygiene | 403 problem details with empty body — no task titles leaked (NFR4.5). |
| Picker boundary | UI uses U2 `/api/org/reportees` only (NFR4.6 / BR3.8). |
| C8 | Callers authorize via C7 first; helpers filter by `userId` (NFR4.7). |
| Logs | U7 logger without dumping task payloads at info (NFR4.8). |
| Digest privilege | Not U3 — deferred to u5 (NFR4.9). |

## Handler authorize mapping

| Operation | authorize call | Allow when |
|-----------|----------------|------------|
| `GET /api/tasks` (self) | read, target = session | always self |
| `GET /api/tasks?subjectUserId=` | read, target = subject | self or manager→reportee |
| `POST /api/tasks` | create for session only | authenticated; no foreign owner |
| `PATCH` / `complete` / `DELETE` | mutate, target = task.ownerId | actor === owner only |

## Threat → control map

| Threat | Control |
|--------|---------|
| Open `subjectUserId` | NFR4.2 C7 before Prisma |
| Client-supplied owner on create | NFR4.3 bind to session |
| Manager edits reportee tasks | NFR4.4 mutate deny |
| Peer enumeration | NFR4.2 / NFR4.5 |
| Full user directory in UI | NFR4.6 reportees API |
| Feature Unit Prisma bypass via C8 | NFR4.7 documented caller duty + userId scope |
