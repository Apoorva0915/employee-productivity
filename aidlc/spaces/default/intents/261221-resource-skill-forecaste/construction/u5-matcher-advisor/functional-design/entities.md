# Entities — u5-matcher-advisor

**Unit:** U5 `u5-matcher-advisor` (kind: service)
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US6.1, US7.1, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

This unit owns the skill matcher and the advisor. The matcher stores nothing. It reads the latest submitted forecast of each active project-month and the directed adjacency pairs. The advisor stores each run and each decision as an insert-only AI log entry. Accepting a draft does not change forecast rows.

```yaml
entities:
  - name: MatcherDemand
    description: One demanded or released person from a latest submitted forecast row of an active project.
    attributes:
      - name: month
        logical_type: string
        required: true
        constraints: YYYY-MM in the forecast window
      - name: projectId
        logical_type: string
        required: true
        references: Project
      - name: role
        logical_type: enum
        required: true
        allowed_values: [TL, DEV, QA, BA, SM]
      - name: technologyId
        logical_type: string
        required: true
        references: Technology
      - name: skills
        logical_type: string
        required: true
        constraints: skills text from the submitted row; empty is allowed
      - name: rowId
        logical_type: string
        required: true
        constraints: submitted forecast row identity used only for walk order
    constraints:
      - A positive change expands into that many demanded people.
      - A negative change expands into that many released people.
      - Skills do not change pairing.
      - People are ordered by forecast-window month earliest first, project id ascending, role order TL, DEV, QA, BA, SM, technology id ascending, and row id ascending.
  - name: MatcherPair
    description: One displayed pairing of demand with a decision.
    attributes:
      - name: demand
        logical_type: MatcherDemand
        required: true
      - name: label
        logical_type: enum
        required: true
        allowed_values: [REDEPLOY, RESKILL, HIRE, UNCLASSIFIED]
      - name: quantity
        logical_type: integer
        required: true
        min: 1
      - name: source
        logical_type: MatcherDemand
        required: false
        constraints: the released person used for this pairing; empty for Hire
      - name: effortDays
        logical_type: integer
        required: false
        constraints: set only for Reskill
      - name: difficulty
        logical_type: enum
        required: false
        allowed_values: [Low, Medium, High]
        constraints: set only for Reskill
    constraints:
      - The label Review is not used.
      - Pairings with the same demand, label, source, effort, and difficulty are shown as one pair with their combined quantity.
  - name: LeftoverRelease
    description: A released person who was not used to cover demand.
    attributes:
      - name: month
        logical_type: string
        required: true
      - name: projectId
        logical_type: string
        required: true
      - name: role
        logical_type: enum
        required: true
        allowed_values: [TL, DEV, QA, BA, SM]
      - name: technologyId
        logical_type: string
        required: true
      - name: skills
        logical_type: string
        required: true
      - name: quantity
        logical_type: integer
        required: true
        min: 1
  - name: MatcherResult
    description: Deterministic matcher output for the current forecast window.
    attributes:
      - name: pairs
        logical_type: list
        required: true
      - name: leftoverReleases
        logical_type: list
        required: true
    constraints:
      - The sum of pair quantities equals the additions in the submitted input.
      - Each released person is used at most once.
      - The same submitted input produces the same pairs and leftover releases.
  - name: AdvisorDraft
    description: The structured recommendation shown as text.
    attributes:
      - name: summary
        logical_type: string
        required: true
      - name: recommendations
        logical_type: list
        required: true
        constraints: each item is text
      - name: trainingOutline
        logical_type: list
        required: true
        constraints: each item is text
    constraints:
      - Output that is not a summary, recommendations, and training outline is not a draft.
  - name: AdvisorRun
    description: One advisor request and its current review state.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: userId
        logical_type: string
        required: true
        references: User
      - name: at
        logical_type: instant
        required: true
      - name: model
        logical_type: string
        required: true
      - name: prompt
        logical_type: string
        required: true
        constraints: aggregated counts, roles, technologies, and skills; no person names and no emails
      - name: toolCalls
        logical_type: list
        required: false
      - name: output
        logical_type: string
        required: false
      - name: label
        logical_type: string
        required: true
        allowed_values: ["AI-generated · review before use"]
      - name: status
        logical_type: enum
        required: true
        allowed_values: [PENDING_REVIEW, ACCEPTED, ACCEPTED_WITH_EDITS, REJECTED, UNAVAILABLE]
      - name: draft
        logical_type: AdvisorDraft
        required: false
        constraints: empty when the run is unavailable
      - name: edited
        logical_type: boolean
        required: true
        default: false
    constraints:
      - The Gemini credential is not an attribute of this entity.
      - A run that is accepted, accepted with edits, or rejected does not return to pending review.
  - name: AdvisorDecision
    description: The recorded accept, accept with edits, or reject for one advisor run.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: advisorRunId
        logical_type: string
        required: true
        references: AdvisorRun
      - name: userId
        logical_type: string
        required: true
        references: User
      - name: at
        logical_type: instant
        required: true
      - name: decision
        logical_type: enum
        required: true
        allowed_values: [ACCEPTED, ACCEPTED_WITH_EDITS, REJECTED]
      - name: editedDraft
        logical_type: AdvisorDraft
        required: false
        constraints: required for accepted with edits; the edited text
    constraints:
      - One run has at most one decision.
      - A decision does not change forecast rows.
      - An edited draft that contains an email address or a run of 10 digits is refused and stores nothing.
      - A decision is stored only when the run is pending review and holds a valid draft.
  - name: AiLogEntry
    description: Insert-only record of an advisor run, edit, or decision, readable only by a System Admin.
    attributes:
      - name: id
        logical_type: string
        required: true
      - name: at
        logical_type: instant
        required: true
      - name: userId
        logical_type: string
        required: true
      - name: model
        logical_type: string
        required: true
      - name: prompt
        logical_type: string
        required: true
      - name: toolCalls
        logical_type: list
        required: false
      - name: output
        logical_type: string
        required: false
      - name: editedDraft
        logical_type: AdvisorDraft
        required: false
      - name: decision
        logical_type: enum
        required: true
        allowed_values: [PENDING_REVIEW, ACCEPTED, ACCEPTED_WITH_EDITS, REJECTED, UNAVAILABLE]
    constraints:
      - Entries cannot be updated or deleted.
      - The Gemini credential is not written to the entry.
relationships:
  - from: MatcherResult
    to: MatcherPair
    cardinality: one-to-many
    direction: MatcherResult contains pairs
  - from: MatcherResult
    to: LeftoverRelease
    cardinality: one-to-many
    direction: MatcherResult contains leftover releases
  - from: MatcherPair
    to: MatcherDemand
    cardinality: many-to-one
    direction: each pair names one demand
  - from: AdvisorRun
    to: AdvisorDraft
    cardinality: one-to-zero-or-one
    direction: a pending or decided run may hold a draft
  - from: AdvisorDecision
    to: AdvisorRun
    cardinality: one-to-one
    direction: each decision belongs to one run
  - from: AiLogEntry
    to: AdvisorRun
    cardinality: many-to-one
    direction: run, edit, and decision entries name the same run
```

## Entity summary

The matcher result is built from submitted demand and releases. It has pairs and leftover releases. The advisor run holds the prompt, the model output, and the review status. A decision is recorded once. The AI log keeps the run, any edit, and the decision, and it cannot be changed.
