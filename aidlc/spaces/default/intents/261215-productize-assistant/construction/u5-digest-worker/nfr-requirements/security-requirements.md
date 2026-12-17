# Security Requirements — u5-digest-worker

**Upstream:** `functional-spec.md`, `rules.md` (BR5.1–BR5.5), `requirements.md` (NFR4), C6, C9.

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR4.1 | Digest job POST shall require a valid service job token. | **Status matrix:** missing `X-Job-Token` → **401**; present but wrong → **401**; valid token → proceed. **No** C9 call on deny (BR5.1). | NFR4, AC3.2.3, C6 |
| NFR4.2 | End-user session alone shall never authorize the digest job. | Session cookie/present without a **valid** job token → still **401** (job privilege is not session-based); never 202. Treat as AC3.2.3 / C6 rule 6. Optional **403** only if product later distinguishes “authenticated but forbidden” after a separate admin role — pilot uses 401 for all unprivileged callers. | NFR4, AC3.2.3 |
| NFR4.3 | Expected job token shall come from environment only. | Canonical env name **`DIGEST_JOB_TOKEN`**; never hardcode; never ship in client bundles (BR5.2). If unset/empty → **fail closed** (all POSTs 401; NFR1.7). | NFR4, C6 |
| NFR4.4 | Token comparison shall be constant-time where the platform allows. | Prefer timing-safe equality against env secret. | NFR4 |
| NFR4.5 | U5 shall not re-expose an open session digest blast route. | Only C6 privileged path triggers digests from this Unit (BR5.5). | NFR4, AC3.2.3 |
| NFR4.6 | Failed auth responses shall not leak whether users/tasks exist. | Problem+json without digest counts or titles. | NFR4 |
| NFR4.7 | Logs shall not record the raw job token value. | Log auth fail/success flags; never echo `X-Job-Token`. | NFR4 |

## Threat considerations

| Threat | Mitigation |
|--------|------------|
| Employee session blast | NFR4.1–NFR4.2, NFR4.5 |
| Stolen/leaked token in source | NFR4.3 |
| Token oracle / timing | NFR4.4 |
| Token in logs | NFR4.7 |

## Not owned by U5

- Email SMTP secrets / ReminderRun content — **u4-reminders**  
- SESSION_SECRET / password / OIDC — **u2-foundation**  
- C9 library trust model internals — **u4-reminders** (assumes privileged caller)
