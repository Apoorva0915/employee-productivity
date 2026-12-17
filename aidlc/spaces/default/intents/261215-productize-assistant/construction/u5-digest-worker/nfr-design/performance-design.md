# Performance Design — u5-digest-worker

**Upstream:** `performance-requirements.md` (NFR1.1–NFR1.3), C6, C9.

## Approach

Keep the U5 edge **thin**: constant-time token compare, then a single in-process C9 call. Do not add queues, fan-out, or DB lookups in U5.

| NFR | Design |
|-----|--------|
| NFR1.1 | Fail-fast path: read `DIGEST_JOB_TOKEN`, compare header, return 401 without importing/running C9. |
| NFR1.2 | Success path: after auth, `await runDailyDigest({ triggeredAt, jobId? })` and map Result → 202 JSON. |
| NFR1.3 | End-to-end wall time inherits U4 digest-loop budgets; U5 documents that dependency only. |

## Budgets

- Deny path p95 ≤ 50 ms.
- Accept overhead excluding C9 ≤ 100 ms.
- No U5-local cache or connection pool beyond the shared app process.
