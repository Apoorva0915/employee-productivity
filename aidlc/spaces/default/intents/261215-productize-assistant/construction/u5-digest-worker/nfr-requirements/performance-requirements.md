# Performance Requirements — u5-digest-worker

**Upstream:** `functional-spec.md` (WF1–WF2), `rules.md` (BR5.1–BR5.5), `requirements.md` (NFR1, NFR5), C6, C9.  
**Note:** U5 **NFR1.x** = job-edge latency and auth overhead; per-user send budgets stay with U4 C9.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.1 | Job auth check (token compare) shall be cheap before any C9 work. | Reject missing/wrong token in p95 **≤ 50 ms** (no C9 call). | Vitest / timed handler with mocked C9. | NFR1, BR5.1, C6 |
| NFR1.2 | Privileged accept path shall not add heavy work beyond C9. | Handler overhead excluding C9 wall time p95 **≤ 100 ms** (token OK → invoke C9 → map 202). | Unit timing with mocked `runDailyDigest`. | NFR1, BR5.3 |
| NFR1.3 | Full job duration is dominated by U4 C9; U5 shall not impose a tighter global SLA than U4’s digest loop. | Document that end-to-end wall time follows U4 NFR1.5 (≤ 50 users / ≤ 3 min with mock/real mail as configured). | Cross-ref U4; U5 integration note. | NFR1, NFR5, C9 |

## Out of scope

- Per-user email send p95 — **u4-reminders**  
- In-app reminder GET — **u4-reminders**  
- Auth/login — **u2-foundation**  
- Health — **u7-ops**
