# Security Design — u5-digest-worker

**Upstream:** `security-requirements.md` (NFR4.1–NFR4.7), BR5.1–BR5.5, C6, C9.

## Defense in depth

| Layer | U5 control |
|-------|------------|
| Privilege | `X-Job-Token` must match env `DIGEST_JOB_TOKEN` (NFR4.1 / BR5.1). |
| Fail closed | Unset/empty `DIGEST_JOB_TOKEN` → all POSTs 401; never open (NFR1.7 / NFR4.3). |
| Session | Browser session alone never authorizes the job (NFR4.2 / BR5.5). |
| Status matrix | Missing/wrong/absent privilege → **401** problem+json; no C9 call. |
| Secrets | Token only in env; never in source or client (NFR4.3). |
| Compare | Prefer timing-safe equality (NFR4.4). |
| Surface | Only `POST /api/jobs/digest`; no alternate blast route (NFR4.5). |
| Denial hygiene | Problem+json without counts/titles (NFR4.6). |
| Logs | Never log raw token (NFR4.7). |

## Handler authorize mapping

| Operation | Control | Allow when |
|-----------|---------|------------|
| `POST /api/jobs/digest` | `X-Job-Token` == `DIGEST_JOB_TOKEN` | Token present and matches |
| Same + session cookie only | Deny 401 | Never |
| C9 `runDailyDigest` | Trusted after U5 gate | In-process after privilege |

## Threat → control map

| Threat | Control |
|--------|---------|
| Employee session blast | NFR4.1–NFR4.2, NFR4.5 |
| Empty env “open” | Fail closed NFR4.3 / NFR1.7 |
| Token in logs/source | NFR4.3, NFR4.7 |
| Timing oracle | NFR4.4 |
