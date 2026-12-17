# Cross-Unit Traceability — Build and Test

**Command:** `aidlc engine sensor-traceability --stage build-and-test`  
**Verdict:** **FAIL** (findings to surface at gate; runtime suite and production build are green)

## Summary

| Bucket | Count / notes |
|--------|----------------|
| Covered FRs via ACs | FR1.x–FR3.x, FR4.3 covered |
| Uncovered parent FRs | FR4.1, FR4.2, FR5.1–FR5.3 (downstream of U2 AC target-path sensor rejects) |
| Uncovered ACs | AC1.1.1, AC1.1.2, AC1.2.1–AC1.2.3, AC1.3.1, AC6.1.1, AC6.1.3 |
| Parent NFRs | NFR1, NFR2, NFR4, NFR5 reported uncovered due to U2 leaf target-path rejects (files exist) |
| Handed-off OK | AC3.2.2 owned by u4-reminders; AC7.1.3 by u2-foundation |

## Root cause of FAIL

U2 `code-generation/traceability.json` stores some `OK` targets as **comma-separated multi-paths** (e.g. `src/lib/auth/service.ts, src/app/api/auth/register/route.ts`). The sensor treats each `target` as a single workspace-relative file, so those rows fail even though the files exist. This is a **traceability artifact hygiene** issue from U2 Code Generation, not missing product code.

## Notable covered IDs (sample)

- AC2.* / AC3.* / AC4.* / AC5.* (tasks, reminders, digests, summaries, authorize) — built
- AC3.2.1 / AC3.2.3 — u4 + u5 digest job
- AC7.1.1 / AC7.1.2 — health + logger (U7); AC7.1.3 — session (U2)

## Gate finding

Fix U2 (and any remaining) CG `traceability.json` rows to one existing file per `OK` target (or split coverage rows) in a follow-up; optional non-blocking for pilot if the team accepts sensor FAIL with green build/tests.
