# Entities — u6-summaries

**Unit:** U6 `u6-summaries` (kind: service)  
**Upstream:** `unit-of-work.md`, `stories.md` (US4.1, US5.1 summary views), `requirements.md`, `components.md` (WorkSummary), `contract-summary.md` (C4, C7, C8).

Owns **no new persisted tables**. WorkSummary is a **projection** over Task data (via C8) plus optional Bedrock narrative. Does not own Task, User, Session, ReminderRun, or Bedrock IAM provisioning.

```yaml
entities: []
```

## Derived (non-persisted)

| Name | Description |
|------|-------------|
| WorkSummary | C4 response shape: `{ completedCount, pendingCount, overdueCount, narrative?, bedrockError? }` for an authorized subject over a daily or weekly UTC window. Optional list details for UI may accompany counts but contract-required fields are the three counts. |
| SummaryWindow | Daily or weekly UTC time bounds used to filter completedAt / pending / overdue. |

## Ownership

| Concern | Owner |
|---------|--------|
| WorkSummary projection + Bedrock call | **u6-summaries** |
| Task / overdue semantics | u3-tasks (via C8) |
| authorize / Session | u2-foundation (C7) |
| S4 page chrome | u1-app-shell (host); U6 owns summary page behaviour |
| Digest / ReminderRun | u4 / u5 |
