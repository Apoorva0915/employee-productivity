# Observability Design — u5-digest-worker

**Upstream:** `observability-requirements.md` (NFR1.8–NFR1.10, NFR5.3), U7 logger.

| Event | Level | Fields (safe) |
|-------|-------|---------------|
| Auth deny | warn | reason: missing \| mismatch \| unset_env |
| Job success | info | sent, skipped, triggeredAt |
| C9 failure | error | message / code; no titles dump |

No automated pager this release (NFR5.3). Never log `X-Job-Token` or `DIGEST_JOB_TOKEN` values.
