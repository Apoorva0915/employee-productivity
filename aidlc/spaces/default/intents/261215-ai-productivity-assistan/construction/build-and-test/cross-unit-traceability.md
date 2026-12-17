# Cross-Unit Traceability

**Stage:** build-and-test  
**Sensor:** `aidlc engine sensor-traceability --stage build-and-test`  
**Verdict:** **PASS** (no uncovered IDs)

Zero-Unit run — all coverage from stage-level `construction/code-generation/traceability.json`.

## Per-ID coverage

| ID | Covered | Owning stage | Target |
|----|---------|--------------|--------|
| FR1.1 | Yes | code-generation | `src/app/api/tasks/route.ts` |
| FR1.2 | Yes | code-generation | `src/app/api/tasks/[id]/route.ts` |
| FR1.3 | Yes | code-generation | `src/lib/tasks/repository.ts` |
| FR2.1 | Yes | code-generation | `src/lib/reminders/service.ts` |
| FR2.2 | Yes | code-generation | `src/app/api/reminders/digest/route.ts` |
| FR3.1 | Yes | code-generation | `src/lib/summaries/service.ts` |
| FR3.2 | Yes | code-generation | `src/lib/bedrock/langgraph.ts` |
| FR4.1 | Yes | code-generation | `src/components/UserPicker.tsx` |
| FR4.2 | Yes | code-generation | `src/lib/api/auth.ts` |
| FR5.1 | Yes | code-generation | `src/lib/auth/service.ts` |
| FR5.2 | Yes | code-generation | `prisma/schema.prisma` |
| NFR1 | Yes | code-generation | `src/app/api/health/route.ts` |
| NFR2 | Yes | code-generation | `prisma/schema.prisma` |
| NFR3 | Yes | code-generation | `package.json` |

## Uncovered elements

None.

## Gate notes (accepted Code Generation risk)

Traceability marks FR1.2 and FR2.2 as built via API/schema targets; the person already accepted at Code Generation that UI task **edit** is missing and the email digest is **manual** rather than scheduled. Those residual product gaps are not uncovered IDs for this sensor, but remain known limitations in `build-and-test-summary.md`.
