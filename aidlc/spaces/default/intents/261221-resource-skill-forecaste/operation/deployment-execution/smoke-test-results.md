# Smoke Test Results

**Upstream:** `cd-config`, `deployment-strategy`, `environment-inventory`, and `build-test-results`.

Target: `http://localhost:3000` after `npm start` of commit `32469f0`. The checks follow the smoke list in `deployment-strategy` and the earlier production smoke in `build-test-results`.

## Verdict

**Pass.** The local production-style server answered the health, login, unsigned-screen, and unsigned-API checks.

## Checks

| Check | Expected | Actual | Result |
|---|---|---|---|
| `GET /api/health` | HTTP 200, `status` `ok`, `database` true | HTTP 200, `{"status":"ok","database":true}` | Pass |
| `GET /login` | HTTP 200 | HTTP 200 | Pass |
| Unsigned `GET /projects` | Redirect to sign-in | HTTP 307, `location: /login?next=%2Fprojects` | Pass |
| Unsigned `GET /report` | Redirect to sign-in | HTTP 307, `location: /login?next=%2Freport` | Pass |
| Unsigned `GET /users` | Redirect to sign-in | HTTP 307, `location: /login?next=%2Fusers` | Pass |
| Unsigned `GET /api/forecaster/projects` | HTTP 401, no payload | HTTP 401 | Pass |
| Unsigned `GET /api/forecaster/matcher` | HTTP 401, no payload | HTTP 401 | Pass |

## Notes

These checks used `curl.exe` against the running local server. They do not sign in. Demo seed was not run. Browser matrix NFR4.1 remains the Build and Test observation: Chromium ran; Edge, Firefox, and Safari did not.

## Assumptions & Open Questions

None.
