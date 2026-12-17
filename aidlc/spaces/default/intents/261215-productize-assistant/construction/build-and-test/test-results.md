# Test Results — Build and Test

**Intent:** 261215-productize-assistant  
**When:** 2026-12-17T14:09:00Z (post loop-back 1)

## Build

| Command | Exit | Notes |
|---------|------|-------|
| `npx next build` | **0** | Typecheck + static generation OK after U7 export hygiene |
| `npm run build` | not re-run | May hit Prisma EPERM while `npm run dev` holds the engine DLL; `npx next build` with existing client is green |

## Unit / integration

| Command | Exit | Result |
|---------|------|--------|
| `npm test` | **0** | 37 files, **149 passed** |
| Per-unit Vitest commands | covered by full suite | Deduped into `npm test` (identical suite-green evidence) |

## Coverage

No numeric project coverage floor (classic). Suite-green obligation: **Met**.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|-----------|--------|----------|--------|----------|--------------|---------|
| CLASSIC-SUITE-GREEN | team Testing Posture | `npm test` exit 0 | 149 passed | this file / `npm test` | build-and-test | Met |
| CI-BEFORE-MERGE | org Testing Posture | CI runs tests before merge | N/A | plan runs no CI Pipeline (`ci-pipeline` SKIP) | build-and-test | N/A |
| NEXT-PROD-BUILD | build-instructions.md | production build exit 0 | exit 0 | `npx next build` | build-and-test | Met |
| BROWSER-E2E | Standard strategy optional | Real browser engine | Not run | Component/login tests use **jsdom** only | build-and-test | Unverified |

## Cross-unit coverage gate

`aidlc engine sensor-traceability --stage build-and-test` → **pass: false**. See `cross-unit-traceability.md`. Primary gap: U2 Code Generation `traceability.json` uses multi-file comma-separated `target` strings the sensor rejects as missing paths (files exist on disk). Surfaced at the approval gate; not a new runtime defect.

## Loop-Back Log

### Loop-back 1 — 2026-12-17T09:42:00Z

- **Diagnosis:** `next build` typecheck fails because `src/app/api/health/route.ts` exports `PROBE_TIMEOUT_MS`. Next.js 15 generated route types require route modules to export only HTTP handlers / config symbols; a numeric export breaks the build.
- **Root-cause stage:** code-generation (`u7-ops`)
- **Planned fix:** Stop exporting the probe timeout (module-local `const`). Re-run Vitest + `npx next build`.
- **Estimated impact:** Trivial — few-line change; no schema/API contract change.
- **Outcome:** Applied; `npx next build` exit 0; U7 checkpoint verified/approved; Build and Test re-entered (Modify — Loop-Back Log preserved).
