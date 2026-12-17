# Observability Requirements — u5-digest-worker

**Upstream:** NFR1/NFR4/NFR5, U7 logger, C6.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.8 | Auth denials shall emit structured logs without the token. | JSON warn/info with reason code (missing/mismatch); no raw token. | Logger mock / code review. | NFR1, NFR4.7 |
| NFR1.9 | Successful job invoke shall log sent/skipped aggregate. | One structured info/warn line with counts after C9 returns. | Unit test / spot-check. | NFR1, C6 |
| NFR1.10 | C9 failures shall be logged at error with safe detail. | Error event + message; no email bodies/titles spam at info. | Code review. | NFR1 |
| NFR5.3 | No automated pager for digest job failures this release. | Ops watch logs / Vitest. | NFR5. | NFR5 |
