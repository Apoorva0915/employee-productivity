# Tracing Configuration

**Upstream:** `performance-design`, `security-design`, `reliability-design`, `monitoring-design`, and `infrastructure-specification`.

## Decision

No distributed tracing service is added. [Q5] The approved `monitoring-design` for every unit says the same. `infrastructure-specification` keeps one in-process Next.js application, so a request does not cross a service boundary except the outbound Gemini call on an advisor run.

## Local timing record

Each forecaster route already records elapsed time:

| Path | Timing field |
|---|---|
| Access decisions | `durationMs` on `forecaster_access_decision` |
| Users, audit, AI log | `durationMs` on those read logs |
| Tracker, report, CSV | `durationMs` from route entry |
| Matcher | `durationMs` from route entry |
| Advisor run and decision | `durationMs` from route entry |
| Org report matcher wait | Included in the report request elapsed time |

The Gemini call uses a 30-second timeout. The matcher GET does not wait on Gemini. An unavailable advisor is a logged outcome, not a trace span.

## Correlation

There is no `traceId` header. An operator correlates a failure by `ts`, `message`, `actorUserId` or `userId` when present, and `projectId` or `route` when present.

## Assumptions & Open Questions

None.
