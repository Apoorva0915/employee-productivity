# Observability Design — u5-matcher-advisor

**Upstream:** `observability-requirements.md`, `functional-spec.md`.

## Logging

Matcher and advisor failures, refused access, rate-limit refusals, Gemini failures, and database failures are logged with the existing application logger. No new monitoring service is added. [Q3] [NFR5.5]
Each failure log includes the route, `actorUserId`, and the outcome.
An access-store failure during `authorizePage` is logged the same way, with outcome unavailable, and the route returns 503 with no data.
Logs do not contain session secrets, password hashes, Gemini credentials, note text, skills text, or advisor draft text.

## AI log

Every advisor run stores the prompt, tool calls, output, model, user, and time in the insert-only AI log. Edits and the decision are linked to that run. The AI log cannot be edited. Only a System Admin can view it. [NFR5.6]

## Latency

Each matcher request logs its elapsed milliseconds from route entry with the existing application logger. That elapsed time includes authorization, reads, and matching. A request that exceeds 2 seconds from route entry is logged as over budget. [NFR1.4]
A local check at about 50 projects, 3 months, and about 10 rows per month confirms that 95 percent of successful HTTP 200 matcher responses return in under 2 seconds from route entry. 503 responses are excluded from that check. [NFR1.1, NFR1.4]
An advisor run that does not finish within 30 seconds is recorded as unavailable.

## Assumptions & Open Questions

None.
