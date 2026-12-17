# Code Summary — u7-ops

## Files created

| Path | Role |
|------|------|
| `src/lib/logger.test.ts` | Structured logger unit tests |

## Files modified

| Path | Change |
|------|--------|
| `src/app/api/health/route.ts` | C5 health JSON; ≤2s probe timeout; degraded on failure; warn log; public-path comment; **PROBE_TIMEOUT_MS module-local** (Build and Test loop-back) |
| `src/lib/logger.ts` | Non-throwing JSON helper (`ts`, `level`, `message` + meta) |
| `src/app/api/api.test.ts` | Degraded + timeout health cases |

## Key decisions

- Probe timeout via `Promise.race` + module-local `PROBE_TIMEOUT_MS = 2000` (not exported — Next.js App Router route modules may only export handlers/config).
- `/api/health` stays outside session middleware (U2 public prefix).
- Kept custom JSON logger (no Pino/Winston) to match NFR5 and existing call sites.
- Health always returns HTTP **200** with `ok`/`degraded` (C5); never leaks driver stacks in the body.

## Tests

| Command | Result |
|---------|--------|
| `npx vitest run src/app/api/api.test.ts src/lib/logger.test.ts` | 2 files, **18 passed** |
| `npx next build` | **exit 0** (typecheck + static generation OK after export hygiene) |
| `npm run lint` | Not run to completion — no ESLint config; Next prompts interactively (deferred) |

## Deviations / loop-back

- **Loop-back 1 from Build and Test:** removed illegal `export` on `PROBE_TIMEOUT_MS` so production typecheck passes. Behaviour of the 2s probe unchanged.
