# Bolt Plan

A **Bolt** is one build pass over a piece of the work that ends in something that runs. The walking-skeleton ceremony, a thin end-to-end first slice, is off. Bolts follow the approved dependency order, one Unit of Work at a time. [Q1] [Q3] [Q4]

**Upstream:** `requirements.md`, `stories.md`, `mockups.md`, `components.md`, `unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`, `contract-summary.md`, and `team-practices.md`.

## Sequence overview

| Order | Bolt | Units | Parallel peers | Notes |
|---|---|---|---|---|
| 1 | B1 Access and personas | u1-access-personas | — | Risk-first access foundation |
| 2 | B2 Projects and baseline | u2-projects-baseline | — | Provided projects and demo seed |
| 3 | B3 Monthly forecasting | u3-monthly-forecast | — | Versioned forecast months |
| 4 | B4 Tracker and org report | u4-tracker-report | — | Tracker, org report, CSV |
| 5 | B5 Skill matcher and advisor | u5-matcher-advisor | — | Matcher and Gemini advisor |

Construction runs one Unit at a time, serially. Delivery stays manual and local.

## B1 — Access and personas

- **Units:** u1-access-personas
- **Walking skeleton:** No
- **Definition of Done:** Password login, SSO callback, and registration all follow the access landing path. The requested internal return path is carried as a same-origin `next` query on the existing sign-in page and is used only when that user may open it. Persona, forecaster links, and the forecast window reach the shared header. Users & roles, Audit & AI log, and Access denied work. Existing productivity features still work. The shared status chip, confirmation dialog, data table, and feedback banner exist.
- **Confidence hypothesis:** The existing session can carry forecaster personas, and a denied request returns 403 with no protected data.
- **Expected demo:** Sign in as a Project Manager and land on Projects. Sign in as Management and land on Org report. A user with no forecaster persona still lands on Tasks.

## B2 — Projects and baseline

- **Units:** u2-projects-baseline
- **Walking skeleton:** No
- **Definition of Done:** Projects and Project baseline show provided projects. No user can create a project or edit a baseline. The demo seed creates Project Phoenix through each owning unit. Reseeding does not move the demo submission.
- **Confidence hypothesis:** Provided projects and baselines can be shown without a project-creation path.
- **Expected demo:** The Phoenix owner sees Project Phoenix. A Project Manager who owns no project sees the empty projects list.

## B3 — Monthly forecasting

- **Units:** u3-monthly-forecast
- **Walking skeleton:** No
- **Definition of Done:** Draft rows, month note, submit, and revise work. A stale draft returns 409. A failed save returns 503 and leaves the saved draft unchanged. Forecast changes and their audit entries succeed together. Projects and Project baseline show each month's status, submitted version, no-change, and net change.
- **Confidence hypothesis:** A submitted forecast version stays unchanged, and a revision draft does not replace it in the org report until that revision is submitted.
- **Expected demo:** Add a forecast row, submit the month, revise it, and see the earlier submitted version remain the submitted version.

## B4 — Tracker and org report

- **Units:** u4-tracker-report
- **Walking skeleton:** No
- **Definition of Done:** Submission tracker, org report, and CSV work for Management and System Admin. The tracker count is the number of active projects that have not submitted the first month of the forecast window. The org report reads the matcher through a matcher slot owned by this unit.
- **Confidence hypothesis:** The org report counts only the latest submitted version and returns in under 2 seconds for 95 percent of requests at about 50 projects.
- **Expected demo:** Open the tracker, filter the org report, and export CSV.

## B5 — Skill matcher and advisor

- **Units:** u5-matcher-advisor
- **Walking skeleton:** No
- **Definition of Done:** The skill matcher fills the matcher slot. The advisor draft uses its own Gemini call with a 30-second limit. An unavailable draft returns 503. The AI log stores prompt, tool calls, and output.
- **Confidence hypothesis:** The matcher is deterministic, and an advisor failure does not change forecast data.
- **Expected demo:** View the matcher, request an advisor draft, and accept or reject it.

## Carried contract details

These settle the open Contract Design findings. [Q6]

- Password login, SSO callback, and registration all follow `landingPath`. The existing login page follows `landingPath` instead of always opening Tasks. The requested internal return path is the `next` query on the existing sign-in page.
- Later units register their contributions when the application starts. An absent owned-projects provider returns no owned projects. An absent AI-log provider returns an empty AI log. An absent tracker-count provider leaves the count unset. An absent month-status provider reports Not started. Seed contributors run in this order: users and personas, projects and ownership, then the demo submission.
- Project month status includes the submitted version, whether the submitted month is no change, and the month's net change. Project baseline also lists earlier stored months outside the forecast window.
- Forecast month includes who submitted it and when. Opening a not-started month does not create a draft. A repeated submit of the same draft returns the existing submitted version. `versionStatus` is required.
- The org report includes the 3-month total, the by-technology signal, and project-months with no submitted forecast. Deletions is the sum of the negative changes. Tracker rows include the owning Project Manager.
- An unavailable advisor draft returns 503. Accept with edits requires `editedDraft`. A second decision on an already decided run returns 409.
- The advisor uses its own Gemini call that allows a full advisor draft and enforces the 30-second limit without changing the existing summary call.
- The AI log requires the prompt and includes tool calls.
- Each OpenAPI block is read together with the shared-errors block.
- The Submission tracker count is the number of active projects that have not submitted the first month of the forecast window.
- Data table columns can render a cell. The feedback banner has success and conflict kinds.
- Forecast reads used by later units are internal. The caller authorizes first. Inactive projects are excluded.
- CSV sections are totals, hire-versus-reskill signal, by role, by technology, month by month, and submitted lines.
- A failed forecast save returns 503 and leaves the previously saved draft unchanged.

## Assumptions & Open Questions

None.
