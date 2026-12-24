# Observability Design — u4-tracker-report

**Upstream:** `observability-requirements.md`, `functional-spec.md`.

## Logging

Tracker, report, and CSV read failures, refused access, matcher failures, and database failures are logged with the existing application logger. No new monitoring service is added. [Q3] [NFR5.5]
Each failure log includes the route, `actorUserId`, and the outcome. A report or CSV log also includes the view and the selected filters when those values are present.
An access-store failure during `authorizePage` is logged the same way, with outcome unavailable, and the route returns 503 with no data.
Logs do not contain session secrets, password hashes, Gemini credentials, note text, or skills text.

## Latency

Each tracker, org-report, and CSV request logs its elapsed milliseconds from route entry with the existing application logger. That elapsed time includes authorization, any navigation-count work, reads, and matching. A request that exceeds 2 seconds from route entry is logged as over budget. [NFR1.5]
A local check at about 50 projects, 3 months, and about 10 rows per month, with the matcher registered, confirms that 95 percent of successful HTTP 200 responses for the tracker, the org report, and the CSV return in under 2 seconds from route entry. 503 responses are excluded from that check. [NFR1.1, NFR1.5]

## Navigation count

A failed navigation count is logged. The log does not include a password. [NFR5.6]

## Assumptions & Open Questions

None.
