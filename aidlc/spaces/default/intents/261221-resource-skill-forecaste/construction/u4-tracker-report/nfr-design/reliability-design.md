# Reliability Design — u4-tracker-report

**Upstream:** `reliability-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Reads leave forecast data unchanged

Forecast write and audit atomicity is owned by u3-monthly-forecast. This unit stores no forecast rows and writes no audit entry. Tracker and report reads leave saved forecast data unchanged. [NFR5.1]

## Database failure

When the database fails, a tracker, report, or CSV read returns 503 and no data. A failed load is not shown as an empty result. The screen says what failed and offers Retry. [NFR5.2]

## Access unavailable

`authorizePage` runs before any tracker, report, or CSV data is read. If that access check cannot complete because the access store is unavailable, the route returns 503 with `application/problem+json` and no tracker, report, or CSV data. The screen uses the same failed-load copy and Retry as a reporting read failure. A 401 or a 403 is not this path. A failed navigation count during that access check leaves the count unset and does not turn the data read into a 503. [NFR5.2]

## Matcher slot

This unit owns the matcher slot. Contract C9 is the skill matcher function `matchSubmittedForecasts`. This unit does not import that later unit. The skill matcher fills the slot by registering that C9 function.

```typescript
export function registerMatcher(
  provider: (submitted: SubmittedForecast[]) => Promise<MatcherResult>,
): void;
```

At application start, the existing contribution registration calls this unit so the navigation count is registered. When the skill matcher unit is present, its registration calls `registerMatcher` with `matchSubmittedForecasts` in that same startup path. Until that call runs, the slot is empty.

`registerMatcher` keeps one provider. A later registration replaces the previous provider, so a restart that registers again still has one matcher.

When the matcher slot is empty, the report still loads and every addition in the filtered demand is Unclassified. After the matcher is registered, a matcher failure — the provider throws, or matching is unfinished when the shared request deadline is reached — returns 503 and no report data. A CSV request uses the same matcher outcome. [NFR5.3]

## Empty result and navigation count

An empty report is distinct from a failed load. When no submitted forecast matches the filters, the report says there is no submitted data for that selection. CSV remains available when the report says there is no submitted data for that selection. [NFR5.4]

When the navigation count cannot be read, the count stays unset. A failed count does not show zero in place of the missing count. [NFR5.7]

## Assumptions & Open Questions

None.
