# Reliability Requirements — u5-digest-worker

**Upstream:** `functional-spec.md` WF1, `rules.md`, `requirements.md` (NFR1, NFR5), C6, C9.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.4 | Auth failure shall not crash the process. | 401/403 problem+json; process remains up. | API test. | NFR1, BR5.1 |
| NFR1.5 | C9 hard failure shall surface as problem+json, not empty 202. | Map DigestError / thrown failure → 5xx problem; do not invent `{ sent: 0 }` success. | Unit test with rejecting C9 mock. | NFR1, BR5.3, C6 |
| NFR1.6 | C9 success counts shall pass through unchanged. | 202 body `{ sent, skipped }` equals C9 Result. | Unit test. | C6, C9 |
| NFR1.7 | Missing env job token at runtime shall fail closed. | If `DIGEST_JOB_TOKEN` unset/empty, all job POSTs deny (403/401); never treat empty as “open”. | Config test. | NFR4, BR5.2 |
| NFR5.4 | Pilot availability: single app/worker host is enough. | No multi-AZ job runner SLA this release. | Affirmed practices. | NFR5 |
