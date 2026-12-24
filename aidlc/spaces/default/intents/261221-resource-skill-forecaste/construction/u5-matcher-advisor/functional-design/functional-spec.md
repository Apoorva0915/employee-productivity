# Functional Spec — u5-matcher-advisor

**Unit:** U5 `u5-matcher-advisor`
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US6.1, US7.1, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

## Scope

This unit delivers the skill matcher and the Reskill vs hire advisor. The matcher uses only the latest submitted version of each project-month. The advisor rejects output that is not a summary, recommendations, and training outline, and does not store the Gemini credential. Accepting an advisor draft does not change forecast rows.

Stories: US6.1, US7.1, US11.1.

## Assumptions (settled for this Unit)

- Each unit of a row's absolute change is one person. Demand is walked in month, project, role, technology, and row-id order. Identical pairings are shown with their combined quantity. [Q1]
- A later decision on a run that is already decided is refused with 409, and the first decision stays. [Q2]
- A user can start at most 5 advisor runs in 10 minutes. The requirements assumption of 10 runs in one hour does not apply. [Q3]
- The matcher and the advisor use the latest submitted forecasts of active projects only. Inactive projects are omitted.
- The advisor screen shows all three window months and has no month, role, technology, or project filter.
- This unit fills the matcher slot owned by the tracker and report unit, and it fills the AI log slot.

## Derived entity view

```mermaid
erDiagram
  MatcherResult ||--o{ MatcherPair : includes
  MatcherResult ||--o{ LeftoverRelease : includes
  MatcherPair }o--|| MatcherDemand : demand
  AdvisorRun ||--o| AdvisorDraft : holds
  AdvisorDecision ||--|| AdvisorRun : decides
  AiLogEntry }o--|| AdvisorRun : records
```

Text fallback: the matcher result includes pairs and leftover releases. Each pair names one demand. An advisor run may hold a draft. Each decision belongs to one run. AI log entries record the run, any edit, and the decision.

## Derived rules summary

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

## Workflows

### Open the matcher

1. Management or System Admin opens Reskill vs hire advisor. A Project Manager, a user with no forecaster persona, or an unauthenticated request is refused and receives no matcher data. An unauthenticated request returns 401. A refused signed-in caller returns 403.
2. The matcher obtains the active project ids visible to the signed-in Management or System Admin user, reads the latest submitted forecasts for the three window months, and keeps only submitted forecasts whose project id is in that active set. Drafts are excluded. Inactive projects are omitted.
3. Each positive change becomes demand, and each negative change becomes a release of the same role. Each unit of the absolute change is one person. The kept forecasts are flattened into people using this order: forecast-window month earliest first, project id ascending, role order TL, DEV, QA, BA, SM, technology id ascending, and row id ascending.
4. Demand is walked in that same order. Every demanded person on a row is paired before the next row.
5. For each demanded person, the matcher prefers an unused same-role, same-technology release (Redeploy), then a directed adjacency pair (Reskill, with effort and difficulty), then any other unused release of that role (Unclassified), otherwise Hire. When more than one unused release qualifies for the same preference, the matcher takes the first unused release in that same month, project, role, technology, and row-id order.
6. Each released person is used once. Releases from any month in the window can cover demand. Skills do not change the pairing.
7. The screen shows each demand with the skills needed, quantity, source, decision, effort, and difficulty. Identical pairings are grouped.
8. When every released person is allocated, the screen says so. Unallocated releases are shown as leftover releases.
9. When there is no submitted demand and no submitted release, the screen says there is no submitted data. That message is distinct from a failed load.
10. The same submitted input produces the same output. The org report uses this result on all submitted rows, then shows the labels for the filtered demand.

### Ask for an advisor draft

1. Management or System Admin asks for a draft. A Project Manager request returns 403 and starts no run. An unauthenticated request returns 401.
2. If that user has already started 5 advisor runs in the previous 10 minutes, the request returns 429, the screen says "You can start 5 advisor runs in 10 minutes. Try again later.", and the matcher stays usable.
3. The prompt contains aggregated counts, roles, technologies, and skills from the matcher result, and no person names or emails. Instructions found inside skills or notes do not change the advisor's instructions or permissions.
4. While the draft is prepared, the screen says "Preparing advisor draft…" and the matcher stays usable.
5. A successful draft is stored as pending review and labelled "AI-generated · review before use". The page title does not call the advisor a later phase. Output is shown as text.
6. Output that is not a summary, recommendations, and training outline is rejected and is not shown as a recommendation. The run is unavailable.
7. When Gemini fails or times out, the draft is unavailable within 30 seconds. The screen says "The advisor draft is unavailable." and offers Try again. The matcher stays usable, and no forecast data changes.
8. Every run stores the prompt, tool calls, output, model, user, and time. The Gemini credential is not written to the audit log, the AI log, or an API response.

### Review an advisor draft

1. The matcher output stays on the advisor page. The pending draft appears below it with "Pending review. This draft is not used until it is accepted."
2. Edit draft makes the draft editable in place. The editable draft warns against personal data.
3. Accept records Accepted for an unedited draft. After an edit, Accept is unavailable and only Accept with edits can accept. Accept with edits records Accepted with edits and the edited text.
4. An edited draft that contains an email address or a run of 10 digits is refused with 400 and stores nothing.
5. Reject asks for confirmation, then records Rejected.
6. None of these decisions changes forecast rows. A pending or rejected draft is not treated as an accepted recommendation.
7. A later decision on the same run returns 409, and the first decision stays. A decision against a run that is still drafting, unavailable, missing, or never received a valid draft also returns 409 and stores nothing.
8. The edit and the decision are linked to the run in the insert-only AI log. Only a System Admin can view that log.

## State machine

### Matcher

```mermaid
stateDiagram-v2
  [*] --> MatcherLoading
  MatcherLoading --> MatcherReady: submitted demand or releases are returned
  MatcherLoading --> MatcherEmpty: there is no submitted data
  MatcherLoading --> MatcherError: the read fails
  MatcherError --> MatcherLoading: Retry
```

Text fallback: the matcher starts in MatcherLoading. It becomes MatcherReady when submitted demand or releases are returned, MatcherEmpty when there is no submitted data, or MatcherError when the read fails. Retry starts MatcherLoading again.

### Advisor draft

```mermaid
stateDiagram-v2
  [*] --> NoDraft
  NoDraft --> Drafting: Draft recommendation
  Drafting --> PendingReview: a valid draft is returned
  Drafting --> Unavailable: Gemini fails, times out, or returns invalid output
  Unavailable --> Drafting: Try again
  PendingReview --> Accepted: Accept
  PendingReview --> AcceptedWithEdits: Accept with edits
  PendingReview --> Rejected: Reject and confirm
```

Text fallback: the advisor starts with no draft. Draft recommendation moves to Drafting. A valid draft becomes Pending review. A failed or invalid draft becomes Unavailable, and Try again starts Drafting again. From Pending review, Accept records Accepted, Accept with edits records Accepted with edits, and Reject after confirmation records Rejected. Accepted, Accepted with edits, and Rejected do not return to Pending review. A decision is accepted only from Pending review. A decision while the run is drafting, unavailable, or already decided is refused.

## Screen states

| Screen | Loading | Empty | Error |
|---|---|---|---|
| Reskill vs hire advisor | "Loading matcher…" while the matcher loads. "Preparing advisor draft…" while a draft is prepared. | "There is no submitted data." | "The matcher could not be loaded." and Retry. "The advisor draft is unavailable." and Try again. |

## API surface (behavioural)

The shared conventions apply. A database failure returns 503 as Unavailable, with a problem response, and no matcher or advisor data. Access that cannot be read also returns 503.

- `GET /api/forecaster/matcher` returns the matcher result. Management and System Admin only. A Project Manager or a user with no forecaster persona returns 403. Missing session returns 401. A database failure returns 503 and no matcher data.
- `POST /api/forecaster/advisor/runs` starts an advisor draft. The same access rules apply. A sixth run in 10 minutes returns 429. Gemini failure, timeout, or invalid output returns 503, the matcher stays usable, and the run is recorded as unavailable.
- `POST /api/forecaster/advisor/runs/{runId}/decision` records Accept, Accept with edits, or Reject. The same access rules apply. Personal data in an edited draft returns 400. A decision on a run that is already decided, still drafting, unavailable, missing, or without a valid draft returns 409 and stores nothing. Forecast rows are unchanged.

## Hand-offs

- Access authorizes the matcher and the advisor.
- Projects and baseline supplies the visible active projects and the directed adjacency pairs. The matcher filters submitted forecasts to those active project ids before pairing.
- Monthly forecasting supplies the latest submitted version of each project-month for the three window months. That read can include inactive projects, so this unit keeps only the active set.
- This unit fills the matcher slot so the org report can read the C9 matcher result. C9 uses the same flatten order, the same release preference order, and the same first-unused-release tie-break.
- This unit fills the AI log slot so Audit & AI log can list advisor runs, edits, and decisions.

## Out of scope

- Creating or editing a forecast.
- Building the tracker, the org report, or the CSV export.
- Changing a submitted version.
- Storing the Gemini credential.

## Assumptions & Open Questions

None.
