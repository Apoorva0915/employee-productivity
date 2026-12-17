# Reliability Design — u5-digest-worker

**Upstream:** `reliability-requirements.md` (NFR1.4–NFR1.7, NFR5.4), C6, C9.

| Failure | Behaviour |
|---------|-----------|
| Missing/wrong token | 401 problem+json; process up (NFR1.4) |
| Env token unset | Fail closed 401 for all POSTs (NFR1.7) |
| C9 throws / DigestError | 5xx problem+json; not empty 202 (NFR1.5) |
| C9 success | 202 `{ sent, skipped }` passthrough (NFR1.6) |
| Host down | Single-host pilot; no multi-AZ SLA (NFR5.4) |
