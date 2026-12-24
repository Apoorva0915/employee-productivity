# Test Results

## Build status

**Success.**

1. `npm run db:migrate` succeeded. All 7 migrations are applied, including `20261224120000_u5_matcher_advisor`. No pending migrations.
2. `npx tsc --noEmit` exited 0.
3. `npm run build` exited 0. Prisma Client generated, Next.js compiled, type-checked, and produced 37 static pages plus the forecaster routes.
4. `npm start` served `http://localhost:3000`. `GET /login` returned 200. An unsigned-in visit to `/projects`, `/report`, `/users`, `/tracker`, `/advisor`, and `/audit` redirected to `/login?next=...`. `GET /api/forecaster/projects` and `GET /api/forecaster/matcher` returned 401 with no protected payload. `GET /api/health` returned 200 with the database reachable.

## Test results

| Command | Result |
|---|---|
| `npm test` | 70 files, 373 tests passed |
| U1 unit command | 27 files, 190 tests passed |
| U2 unit command | 6 files, 37 tests passed |
| U3 unit command | 6 files, 35 tests passed |
| U4 unit command | 6 files, 41 tests passed |
| U5 unit command | 6 files, 53 tests passed |
| Latency suite `npx vitest run src/app/api/forecaster/access-latency.test.ts src/app/api/forecaster/projects-latency.test.ts src/app/api/forecaster/forecast-latency.test.ts src/app/api/forecaster/report-latency.test.ts src/app/api/forecaster/matcher-latency.test.ts` | 5 files, 9 tests passed |

No tests failed or were skipped.

The U1 unit command overlaps later unit files. Those overlapping files are not counted twice in the full-suite total. After the first full suite, `forecast-latency.test.ts` gained remove, note, submit, and revise samples; the full suite and the U3 unit command were re-run and stayed green.

## Failure details

None in this run.

## Coverage report

No coverage provider is configured. The team sets no numeric coverage floor. The full suite stayed green.

## Target Verification Matrix

See `build-and-test-summary.md`. Build, type check, migrations, suite, and unit commands Met. U1–U5 latency Met in Node. NFR3.1 Met from Chromium plus jsdom. NFR4.1 Unverified because only Chromium ran, not Edge, Firefox, and Safari. CI-before-merge N/A with owning stage `ci-pipeline`.

## Browser evidence

Login, unsigned-in redirects, Tasks, Access denied, Org report, Submission tracker, Reskill vs hire advisor, and Projects were opened in Chromium against the local production server. Component tests also ran in jsdom. jsdom is a DOM emulator, not a real browser engine. Edge, Firefox, and Safari did not run.

## Loop-Back Log

### Loop-back 1 — 2026-12-24T12:02:47Z

- **Diagnosis:** `npm run build` fails because U1 made SSO start accept an optional `NextRequest`. `npx tsc --noEmit` fails on U4 report typing and U5 advisor typing. U1–U3 have no executable local p95 checks. The forecast month screen does not let a Project Manager edit a draft row.
- **Root-cause stage:** code-generation for `u1-access-personas`, `u2-projects-baseline`, `u3-monthly-forecast`, `u4-tracker-report`, and `u5-matcher-advisor`.
- **Planned fix:** Make SSO start take a required `NextRequest`. Repair the TypeScript errors in report and advisor source and tests. Add an in-place forecast row edit that PUTs the row. Add in-process 20-sample p95 checks for U1, U2, and U3 route handlers with mocked session and catalog reads, matching the U4/U5 latency tests.
- **Estimated impact:** effort: a few hours of local TypeScript and test work; financial cost: none; risk: low, limited to request typing, UI edit, and test fixtures.
