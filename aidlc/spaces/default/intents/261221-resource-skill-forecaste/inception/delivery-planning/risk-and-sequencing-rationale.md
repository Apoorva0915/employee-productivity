# Risk and Sequencing Rationale

A **Bolt** is one build pass over a piece of the work that ends in something that runs.

## Heuristic

Risk-first along the approved dependency chain. [Q1] [Q2] Access and personas come first because every later forecaster read and write depends on that access decision. The walking-skeleton ceremony, a thin end-to-end first slice, is off.

## DAG respect

| Bolt | Depends on | Deviation from approved unit order? |
|---|---|---|
| B1 Access and personas | — | No |
| B2 Projects and baseline | u1-access-personas | No |
| B3 Monthly forecasting | u2-projects-baseline | No |
| B4 Tracker and org report | u3-monthly-forecast | No |
| B5 Skill matcher and advisor | u4-tracker-report | No |

The approved unit order stays. Tracker and org report owns a matcher slot. The skill matcher fills that slot when B5 is built. Until that provider is registered, the org report says the hire-versus-reskill signal is unavailable. [Q6]

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Forecaster access weakens existing productivity access | Medium | High | B1 keeps existing roles and existing productivity tests |
| A forecast change is stored without its audit entry | Low | High | Forecast and audit share one transaction |
| Gemini is unavailable or slow | Medium | Medium | Advisor draft is unavailable within 30 seconds. Matcher stays usable |
| Demo reseed moves the submitted demo month | Low | Medium | Reseeding does not move or recreate the demo submission |
| Local database is unavailable | Low | High | Docker Compose PostgreSQL on host port 5440 |

## Assumptions & Open Questions

None.
