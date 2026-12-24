# Reliability Design — u5-matcher-advisor

**Upstream:** `reliability-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Forecast data stays unchanged

Forecast write and audit atomicity is owned by u3-monthly-forecast. This unit stores no forecast rows. Accepting, accepting with edits, or rejecting an advisor draft does not change forecast rows. An advisor run, edit, or decision and its AI log entry succeed or fail together. If the database cannot store the change, the previous saved data remains and the user is told the save failed. [NFR5.1]

## Database failure

When the database fails, a matcher or advisor read returns 503 and no data. A failed load is not shown as an empty result. The screen says what failed and offers Retry. [NFR5.2]

## Access unavailable

`authorizePage` runs before any matcher or advisor data is read or written. If that access check cannot complete because the access store is unavailable, the route returns 503 with `application/problem+json` and no matcher or advisor data. A 401 or a 403 is not this path. [NFR5.2]

## Gemini failure

When Gemini fails, times out, or returns output that is not a summary, recommendations, and training outline, the advisor says the draft is unavailable and offers another try. The matcher on the same page stays usable. No forecast data changes. Try again starts a new run and counts toward the rate limit. [NFR5.3, NFR6.1]

Failed advisor writes are not retried automatically. The person can try again.

## Empty matcher and rate limit

An empty matcher result is distinct from a failed load. When there is no submitted demand and no submitted release, the screen says there is no submitted data. [NFR5.4]

A user can start at most 5 advisor runs in 10 minutes. The count is keyed by `userId` and stored advisor runs in PostgreSQL. The sixth run returns 429, starts no Gemini call, and leaves the matcher usable. Concurrent requests cannot both pass as a sixth run. [NFR6.2]

A later decision on a run that is already decided, still drafting, unavailable, missing, or without a valid draft returns 409 and stores nothing. The first decision stays. Two decisions that arrive together leave one recorded decision. [NFR6.3]

## Matcher registration

This unit fills the matcher slot owned by the tracker and report unit. At application start it registers C9 `matchSubmittedForecasts`. The org report then uses that function. This unit also registers the AI log provider.

## Assumptions & Open Questions

None.
