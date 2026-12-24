# Quality Gates

**Upstream:** `build-and-test-summary`, `build-test-results` in `construction/build-and-test/test-results.md`, and the `code-summary` files for the five units.

## Merge gates

These gates match the commands Build and Test recorded. A failed command fails the workflow. [Q3]

| Gate | Command | Pass condition | Source |
|---|---|---|---|
| Migrations | `npm run db:migrate` | All Prisma migrations apply | Build and Test `DB-MIGRATE` |
| Type check | `npx tsc --noEmit` | Exit 0 | Build and Test `TYPECHECK` |
| Test suite | `npm test` | Exit 0; the existing productivity tests stay green | Build and Test `SUITE-GREEN` |
| Production build | `npm run build` | Exit 0 | Build and Test `BUILD-NPM` |

Unit commands stay inside `npm test`. The latency checks for access, projects, forecast, report, and matcher are part of that suite and stay in Node with mocked reads.

## Coverage

The team keeps the suite green and sets no numeric coverage floor. No coverage provider is configured. The declined 80 percent line-coverage floor is not a merge gate. [Q3]

## Lint

Team practice is to keep `next lint` green before merge once CI exists and an ESLint configuration is present. No ESLint configuration file is in the repository, and `next lint` is interactive. The workflow does not run `next lint` until that configuration exists. [Q3]

## What is not a merge gate

- Real-browser checks. Build and Test opened Chromium locally. Edge, Firefox, and Safari were not run. That gap stays a known limitation, not a CI command.
- Live-Postgres latency. The recorded latency checks use mocked reads in Node.
- The demo seed. It runs only when `FORECASTER_DEMO_PASSWORD` is set.
- Artifact publication. There is no artifact repository. [Q4]
- Deployment. Delivery stays manual and local.

## Failure

Any failed merge-gate command blocks the pull request. The operator fixes the failure locally with the same command, then pushes again.

## Assumptions & Open Questions

None.
