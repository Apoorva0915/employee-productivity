# Logical Components — u5-matcher-advisor

**Upstream:** `tech-stack-decisions.md`, `functional-spec.md`, `contract-summary.md`.

## Components

| Component | Responsibility | Failure domain |
|---|---|---|
| Matcher route | Authorize and return the matcher result | A route failure returns 401, 403, or 503 and no matcher data |
| Advisor run route | Authorize, enforce the rate limit, call Gemini, and store the run | A route failure returns 401, 403, 429, or 503 and no accepted recommendation |
| Advisor decision route | Authorize and record Accept, Accept with edits, or Reject | A route failure returns 400, 401, 403, 409, or 503 and stores nothing |
| Skill matcher | Flatten submitted rows, pair demand with releases, and return a deterministic result | A matcher failure does not change forecast rows |
| Advisor | Build the prompt, call Gemini, validate the draft, and record the decision | A Gemini failure leaves the matcher usable |
| AI log provider | Fill the C10 AI log slot with insert-only advisor entries | A failed log write fails the advisor change with it |

## Isolation strategy

Matcher and advisor data stay in the existing application and database. Existing productivity features remain. A separate matching service and a separate advisor model were set aside because the matcher and the advisor must reuse the existing users, session, and database. [NFR7.1]

The matcher reads active projects through the projects module and latest submitted forecasts through C8. It registers C9 so the org report can call the same matcher. The advisor uses the existing Gemini integration. Access does not import this unit. Access unavailable before a matcher or advisor call returns 503 and no data.

## Assumptions & Open Questions

None.
