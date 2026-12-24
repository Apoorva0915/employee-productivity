# Monitoring Design — u5-matcher-advisor

**Upstream:** `observability-design.md`, `reliability-design.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `logical-components.md`, `components.md`, `functional-spec.md`, `contract-summary.md`.

No new monitoring service is added. Matcher and advisor routes write through the existing application logger. Every advisor run also stores an insert-only AI log entry. [Q2] [NFR5.5, NFR5.6]

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Matcher latency | Elapsed milliseconds logged from route entry | Under 2 seconds for 95 percent of successful HTTP 200 responses, at about 50 projects, 3 months, and about 10 rows | The matcher stays inside the stated budget, and the org report can still meet its own budget when the matcher is registered. [NFR1.1, NFR1.4] |
| Advisor availability | Advisor run outcome | An unavailable draft is reported within 30 seconds | A Gemini failure does not leave the page waiting without a result. [NFR6.1] |
| Matcher, advisor, and Gemini failures | Existing application logger | Any database failure, access-store failure, rate-limit refusal, or Gemini failure is visible | An operator can see a fail-closed read or an unavailable draft. [NFR5.2, NFR5.3] |

Each matcher request writes its elapsed-milliseconds entry, including when the request is allowed. A request that exceeds 2 seconds from route entry is logged as over budget. The local p95 check uses successful HTTP 200 responses only and excludes 503. The elapsed time includes authorization, reads, and matching. [NFR1.4]

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Matcher unavailable | Database failure or access-store failure logged as error | High | Local application log |
| Advisor draft unavailable | Gemini failure, timeout, invalid output, missing credential, or a failed prompt check logged as error | High | Local application log |
| Denied matcher or advisor request | Denied request logged as warn, with route, actorUserId, and status | Low | Local application log |
| Advisor rate limit | Sixth run in 10 minutes logged as warn | Low | Local application log |
| Over-budget matcher read | Elapsed time from route entry exceeds 2 seconds | Low | Local application log |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Successful matcher responses | 95 percent of HTTP 200 responses return in under 2 seconds from route entry at the reference volume. The local check in `npm test` issues 20 matcher requests and fails if p95 is 2000 milliseconds or more. | Local check at that volume |
| Advisor timeout | A Gemini failure or timeout is reported as unavailable within 30 seconds, and the matcher stays usable | Each advisor run |
| Read integrity | A failed load returns 503 and no data, and is not shown as an empty result | Each failed read |
| Empty matcher | When there is no submitted demand and no submitted release, the screen says there is no submitted data | Each matcher read with no submitted rows |

## Logs & Tracing

Structured logs stay in the existing application logger. Each failure log includes the route, `actorUserId`, and the outcome. An access-store failure during `authorizePage` is logged with outcome unavailable. Log entries omit session secrets, password hashes, Gemini credentials, the Gemini URL, note text, skills text, and advisor draft text. [NFR5.5, NFR8.1]

Every advisor run stores the prompt, tool calls, output, model, user, and time in the insert-only AI log. Edits and the decision are linked to that run. The AI log cannot be edited. Only a System Admin can view it. The Gemini credential is not written to the AI log. [NFR5.6, NFR2.8, NFR8.1]

No new log aggregator or tracing service is added. Accepting, accepting with edits, or rejecting an advisor draft does not change forecast rows and writes no forecast audit entry. [NFR5.1]

## Dashboards

No new dashboard. The local application log is the operator view of matcher and advisor failures and over-budget reads. A System Admin uses the existing AI log page to review advisor runs.

## Assumptions & Open Questions

None.
