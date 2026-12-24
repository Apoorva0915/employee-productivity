# Business Rules — u5-matcher-advisor

**Unit:** U5 `u5-matcher-advisor`
**Upstream:** US6.1, US7.1, US11.1; FR6, FR7, FR11, NFR3, NFR4, NFR6, NFR8.

```yaml
rules:
  - id: BR6.1
    statement: The matcher pairs each demanded person with a released person of the same role, preferring same technology, then a directed adjacency pair, then any other release of that role, otherwise Hire.
    category: calculation
    applies_to: MatcherPair
    trigger: The matcher runs on the latest submitted forecasts.
    logic: >
      Demand is a positive change. Supply is a negative change of the same role.
      Demand is walked in month, project, role, technology, and row-id order.
      For each demanded person, the matcher prefers an unused release of the same role and the same technology, labelled Redeploy.
      If none remains, it prefers an unused release of the same role whose technology has a directed adjacency to the demand technology, labelled Reskill, with that pair's effort and difficulty.
      If none remains, it uses any other unused release of that role, labelled Unclassified.
      When more than one unused release qualifies for the same preference, the matcher takes the first unused release in month, project, role, technology, and row-id order.
      If no unused release of that role remains, the demand is Hire and has no source.
      The seeded pairs are .NET to React (30 days, Medium), .NET to Java (20 days, Low), Manual Testing to Selenium (20 days, Medium), Angular to React (15 days, Low), Java to Python (25 days, Medium), and SQL Server to Power BI (15 days, Low).
      Releases from any month in the forecast window can cover demand. Skills do not change the pairing.
      The label Review is not used.
    violation_behaviour: A pair that skips an available same-technology release of the same role does not meet this rule.
    source: FR6.1 / AC6.1.1 / AC6.1.2 / AC6.1.3
  - id: BR6.2
    statement: Each unit of a row's absolute change is one person, and identical pairings are shown with their combined quantity.
    category: calculation
    applies_to: MatcherDemand
    trigger: The matcher expands submitted rows.
    logic: >
      The latest submitted forecasts are flattened into demanded people and released people before pairing.
      Month order is the forecast-window order, earliest month first.
      Project order is project id ascending.
      Role order is TL, DEV, QA, BA, SM.
      Technology order is technology id ascending.
      Row-id order is row id ascending.
      Within one row, people are ordered by that row's identity, and each person from the same row shares that row's month, project, role, technology, and skills.
      A row with change 3 is three demanded people. A row with change -2 is two released people.
      Every demanded person on a row is paired before the next row in walk order.
      Pairings that share the same demand month, project, role, technology, skills, label, source, effort, and difficulty are shown as one pair whose quantity is the number of those people.
      Leftover releases that share the same month, project, role, technology, and skills are shown with their combined quantity.
    violation_behaviour: A row is not treated as a single person when its absolute change is greater than 1.
    source: FR6.2 / AC6.1.4 / Q1
  - id: BR6.3
    statement: The advisor screen shows each demand with skills, quantity, source, decision, effort, and difficulty, and it lists leftover releases.
    category: policy
    applies_to: MatcherResult
    trigger: Management or System Admin opens Reskill vs hire advisor.
    logic: >
      The screen covers submitted forecasts for all three window months of active projects.
      When every released person is allocated, the screen says so.
      Unallocated releases are shown as leftover releases.
      When there is no submitted demand and no submitted release, the screen says there is no submitted data.
      That empty message is distinct from a failed load.
    violation_behaviour: Leftover releases are not hidden when any released person remains unused.
    source: FR6.2
  - id: BR6.4
    statement: Only Management and System Admin can run or view the matcher.
    category: authorization
    applies_to: MatcherResult
    trigger: A caller requests the matcher.
    logic: >
      Management and System Admin receive the matcher result.
      A Project Manager, a user with no forecaster persona, or an unauthenticated request is refused and receives no matcher data.
      An unauthenticated request returns 401. A refused signed-in caller returns 403.
    violation_behaviour: A Project Manager request returns 403 and no matcher data.
    source: FR6.3 / AC6.1.5
  - id: BR6.5
    statement: The matcher uses only the latest submitted version of each active project-month, uses each released person once, and returns the same output for the same input.
    category: constraint
    applies_to: MatcherResult
    trigger: The matcher reads submitted forecasts or is asked to match again.
    logic: >
      Drafts are excluded. A revision draft is not used until it is submitted.
      The matcher first obtains the active project ids visible to Management or System Admin from the project catalog, then reads the latest submitted forecasts for the three window months, then keeps only submitted forecasts whose project id is in that active set. Inactive projects are omitted.
      Each released person is used once.
      Running the matcher twice on the same submitted input returns identical pairs and leftover releases.
      The org report uses this same result on all submitted rows, then shows the labels for the filtered demand.
    violation_behaviour: A draft or an earlier submitted version is not used as matcher input.
    source: FR6 / FR6.1 / AC6.1.4
  - id: BR7.1
    statement: Management and System Admin can ask for an AI draft labelled for review, and the page title does not call the advisor a later phase.
    category: policy
    applies_to: AdvisorRun
    trigger: Management or System Admin asks for a draft.
    logic: >
      The advisor uses the Gemini integration already configured in this project.
      A successful draft is labelled "AI-generated · review before use" and has status pending review.
      The page title is "Reskill vs hire advisor". It does not say "later phase".
      A Project Manager request returns 403 and starts no run.
      An unauthenticated request returns 401.
    violation_behaviour: A draft is not shown without the review label.
    source: FR7.1 / AC7.1.1 / AC7.1.6
  - id: BR7.2
    statement: Accepting an unedited draft records Accepted, accepting an edited draft records Accepted with edits, and rejecting after confirmation records Rejected. None of these decisions changes forecast rows.
    category: policy
    applies_to: AdvisorDecision
    trigger: Management or System Admin accepts, edits, or rejects a pending draft.
    logic: >
      The matcher output stays on the advisor page. The draft appears below it.
      Edit draft makes the draft editable in place.
      Accept, Accept with edits, and Reject are separate actions. Accept with edits is available only after the draft text has been changed. After an edit, Accept is unavailable.
      Rejecting asks for confirmation.
      A pending or rejected draft is not treated as an accepted recommendation.
      An edited draft that contains an email address or a run of 10 digits is refused with 400 and stores nothing.
      Accepting a draft does not change forecast rows.
    violation_behaviour: A decision that changes a forecast row does not meet this rule.
    source: FR7.2 / AC7.1.2
  - id: BR7.3
    statement: When Gemini cannot produce a draft, the advisor says the draft is unavailable within 30 seconds and offers another try, and the skill matcher stays usable.
    category: policy
    applies_to: AdvisorRun
    trigger: Gemini fails, times out, or returns output that is not a summary, recommendations, and training outline.
    logic: >
      The run status is unavailable and no draft is shown as a recommendation.
      The screen says "The advisor draft is unavailable." and offers Try again.
      The matcher result on the same page stays usable.
      No forecast data changes.
      Try again starts a new run and counts toward the rate limit.
    violation_behaviour: A failed draft does not block the matcher.
    source: FR7.3 / NFR6 / AC7.1.3
  - id: BR7.4
    statement: Advisor output is shown as text, instructions inside skills or notes do not change the advisor, and the prompt contains no person names and no emails.
    category: validation
    applies_to: AdvisorDraft
    trigger: The advisor builds a prompt or receives model output.
    logic: >
      Output that does not match summary, recommendations, and training outline is rejected and is not shown as a recommendation.
      Advisor output is shown as text.
      Instructions found inside skills or notes do not change the advisor's instructions or permissions.
      The prompt contains aggregated counts, roles, technologies, and skills, and no person names or emails.
    violation_behaviour: Malformed output is treated as unavailable and is not shown as a recommendation.
    source: FR7.4
  - id: BR7.5
    statement: Every advisor run stores the prompt, tool calls, output, model, user, and time, and only a System Admin can view that log. The Gemini credential is not written to the audit log, the AI log, or an API response.
    category: policy
    applies_to: AiLogEntry
    trigger: An advisor run, edit, or decision is recorded, or a System Admin opens the AI log.
    logic: >
      Edits and the decision are linked to that run.
      The log is insert-only and cannot be edited.
      Only a System Admin can view it.
      The Gemini credential is not stored in the AI log, the audit log, or an API response.
    violation_behaviour: A log entry that contains the Gemini credential does not meet this rule.
    source: FR7.5 / NFR8 / AC7.1.5 / AC7.1.7
  - id: BR7.6
    statement: A user can start at most 5 advisor runs in 10 minutes.
    category: constraint
    applies_to: AdvisorRun
    trigger: A user starts an advisor run.
    logic: >
      The count includes successful, unavailable, and retried runs started by that user in the previous 10 minutes.
      The sixth run is refused with 429 and starts no Gemini call.
      The screen says "You can start 5 advisor runs in 10 minutes. Try again later."
      The matcher stays usable.
      The requirements assumption of 10 runs in one hour does not apply. The approved stories, mockup, and contract set 5 runs in 10 minutes.
    violation_behaviour: A sixth run in 10 minutes returns 429 and no draft.
    source: AC7.1.4 / Q3
  - id: BR7.7
    statement: A later decision on a run that is already accepted, accepted with edits, or rejected is refused, and the first decision stays.
    category: constraint
    applies_to: AdvisorDecision
    trigger: A decision is sent for a run that already has a decision.
    logic: >
      The later decision returns 409 and stores nothing.
      The first decision remains on the run and in the AI log.
      Two decisions that arrive together leave one recorded decision.
      A decision is accepted only when the run is pending review and holds a valid draft.
      A decision against a run that is still drafting, unavailable, missing, or never received a valid draft returns 409 and stores nothing.
    violation_behaviour: The first decision is not replaced.
    source: FR7.2 / Q2
  - id: BR11.1
    statement: Loading, empty, error, and an expired session are distinct on the advisor screen, and stored skills text is unchanged.
    category: policy
    applies_to: Reskill vs hire advisor
    trigger: The advisor screen loads, a load fails, or a session expires.
    logic: >
      Loading is shown while the matcher loads. Drafting says "Preparing advisor draft…" and the matcher stays usable.
      When the matcher load fails, the screen says what failed and offers Retry. The error is not shown as an empty result.
      When the session expires, the next request returns 401 and the user is sent to sign in. Previously saved forecast data remains.
      Skills containing commas, quotes, newlines, or non-ASCII characters are shown unchanged. Markup is displayed as text.
      Every action is available by keyboard. Status is not conveyed by color alone.
      The screen is usable in current desktop Chrome, Edge, Firefox, and Safari.
    violation_behaviour: A failed matcher load is not shown as "no submitted data".
    source: FR11.1 / FR11.2 / FR11.3 / AC11.1.1 / AC11.1.2 / AC11.1.3 / NFR3 / NFR4
```

## Rules summary

| ID | Rule |
|---|---|
| BR6.1 | The matcher prefers Redeploy, then Reskill, then Unclassified, otherwise Hire. |
| BR6.2 | Each unit of absolute change is one person, and identical pairings are grouped. |
| BR6.3 | The advisor screen shows demand, leftover releases, and the all-allocated message. |
| BR6.4 | Only Management and System Admin can view the matcher. |
| BR6.5 | The matcher uses the latest submitted version, uses each release once, and is deterministic. |
| BR7.1 | A draft is labelled for review, and a Project Manager is refused. |
| BR7.2 | Accept, accept with edits, and reject are recorded, and forecast rows stay unchanged. |
| BR7.3 | An unavailable draft is reported within 30 seconds, and the matcher stays usable. |
| BR7.4 | Output is checked and shown as text, and the prompt has no person names or emails. |
| BR7.5 | The AI log is insert-only, System Admin only, and holds no Gemini credential. |
| BR7.6 | A user can start at most 5 advisor runs in 10 minutes. |
| BR7.7 | A second decision on the same run is refused. |
| BR11.1 | Loading, empty, error, and session expiry stay distinct, and skills text is unchanged. |

## Assumptions & Open Questions

None.
