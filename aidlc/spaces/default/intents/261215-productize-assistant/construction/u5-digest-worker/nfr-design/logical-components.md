# Logical Components — u5-digest-worker

**Upstream:** `functional-spec.md`, `tech-stack-decisions.md`, performance/security/scalability/reliability/observability designs, C6, C9.

## Component inventory

| Logical component | Responsibility | Failure domain | Blast radius | Shared resources |
|-------------------|----------------|----------------|--------------|------------------|
| DigestJobRoute | C6 `POST /api/jobs/digest` | HTTP edge | Job trigger UX | Env token |
| JobTokenGate | Compare `X-Job-Token` to `DIGEST_JOB_TOKEN` (timing-safe) | Auth deny | All digests | Env |
| DigestJobInvoker | Call U4 C9 `runDailyDigest`; map Result → 202 / problem | C9 failure | Email/audit via U4 | C9 export |
| JobLogger | Structured deny/success/fail logs | Logging | Ops visibility | U7 logger |

## Isolation strategy

- **U5 ↔ U4:** Import C9 only; never duplicate send/ReminderRun.
- **U5 ↔ U2:** Do not use session as privilege.
- **U5 ↔ Ops:** External cron supplies schedule; U5 supplies secured HTTP.
- **Failure:** Gate deny stops before C9; C9 errors surface as 5xx.

## Mapping to infrastructure (later)

| Logical | Physical (this release) |
|---------|-------------------------|
| DigestJobRoute | Next.js Route Handler `src/app/api/jobs/digest` |
| JobTokenGate | `src/lib/jobs/` (or equivalent) |
| DigestJobInvoker | Thin wrapper around `runDailyDigest` |
| Deploy | Same Next.js process and/or separately runnable entry (NFR5.5) |

```mermaid
flowchart LR
  Cron["Scheduler / cron"] --> DigestJobRoute
  DigestJobRoute --> JobTokenGate
  JobTokenGate -->|deny 401| End1["Stop"]
  JobTokenGate -->|ok| DigestJobInvoker
  DigestJobInvoker --> C9["U4 runDailyDigest"]
  DigestJobInvoker --> JobLogger
```

*Text fallback:* Cron hits DigestJobRoute; JobTokenGate denies or DigestJobInvoker calls U4 C9 and logs outcomes.
