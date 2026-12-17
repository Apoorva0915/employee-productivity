# Build and Test Summary

**Status:** Ready for human gate — production build and Vitest suite green after U7 loop-back.

## Prerequisites

- `.env` from `.env.example` (`DATABASE_URL`, `SESSION_SECRET`, `DIGEST_JOB_TOKEN` for digest cron)
- Postgres via Docker Compose
- Prefer stopping `npm run dev` before `prisma generate` / full `npm run build` on Windows

## Test type inventory

| Type | Artifact | Notes |
|------|----------|-------|
| Unit (per-unit) | Code Generation | Vitest colocated |
| Integration / boundaries | `integration-test-instructions.md` | Standard strategy |
| Performance / security instruction packs | Not generated | Comprehensive-only |
| E2E / real browser | Not run | **jsdom** for component/login tests |

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|-----------|--------|----------|--------|----------|--------------|---------|
| CLASSIC-SUITE-GREEN | team Testing Posture | `npm test` exit 0 | 149 passed | `test-results.md` | build-and-test | Met |
| CI-BEFORE-MERGE | org Testing Posture | CI before merge | N/A | `ci-pipeline` SKIP | build-and-test | N/A |
| NEXT-PROD-BUILD | build-instructions | build exit 0 | exit 0 | `npx next build` | build-and-test | Met |
| BROWSER-E2E | Standard optional | Real browser | Not run | jsdom only | build-and-test | Unverified |

## Cross-unit coverage

Sensor **FAIL** — see `cross-unit-traceability.md` (U2 multi-file traceability targets). Surfaced at gate.

## Readiness

| Gate | Assessment |
|------|------------|
| Build-ready | Yes (`npx next build` exit 0) |
| Test-ready | Yes (149 Vitest passed) |
| Deployment-ready | Pilot-local yes; no CI Pipeline this plan |

## Loop-back

Loop-back 1 (U7 health `PROBE_TIMEOUT_MS` export) applied and closed; log preserved in `test-results.md`.
