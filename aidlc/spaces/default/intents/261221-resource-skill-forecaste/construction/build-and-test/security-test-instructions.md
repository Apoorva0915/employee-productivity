# Security Test Instructions

## Framework

Vitest route and service tests. They run in Node with mocked session and Prisma.

## How to run

```bash
npm test
```

The full suite includes the security cases already written beside the forecaster routes.

## Required cases

- Unauthenticated forecaster API calls return 401 and no protected data
- Denied personas return 403
- Inactive or unknown named projects return 404 before authorization data is returned
- Personal data in forecast notes, skills, and advisor drafts is refused
- Advisor rate limit returns 429 on the sixth run in 10 minutes
- Session secrets, password hashes, and Gemini credentials stay out of API bodies and logs
- Audit and AI log writes are insert-only

## Manual local checks

- Unsigned-in visit to a forecaster page redirects to `/login` and keeps `next`
- `.env` is not committed
- Demo seed is not run unless `FORECASTER_DEMO_PASSWORD` is set locally

## Out of scope here

No DAST scanner or live multi-browser matrix is configured. Browser-family coverage stays a later local check if a real browser engine is available.
