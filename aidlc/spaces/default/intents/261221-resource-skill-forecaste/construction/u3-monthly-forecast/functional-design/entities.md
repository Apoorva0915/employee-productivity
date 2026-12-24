# Entities — u3-monthly-forecast

**Unit:** U3 `u3-monthly-forecast` (kind: service)
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US3.1, US3.2, US3.3, US3.4, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

This unit owns ForecastVersion and ForecastRow. It reads Project, the project baseline, Technology, and skill suggestions. It reads ProjectOwnership only through the access decision. A submitted version names the User who submitted it.

```yaml
entities:
  - name: ForecastVersion
    description: One version of one project-month. A draft can be edited. A submitted version is never changed.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: projectId
        logical_type: string
        required: true
        references: Project.id
      - name: month
        logical_type: string
        required: true
        constraints: YYYY-MM
      - name: version
        logical_type: integer
        required: true
        min: 1
      - name: status
        logical_type: enum
        required: true
        allowed_values: [DRAFT, FINAL]
      - name: note
        logical_type: string
        required: true
        max: 280
        default: ""
      - name: submittedBy
        logical_type: string
        required: false
        references: User.id
      - name: submittedAt
        logical_type: timestamp
        required: false
      - name: revision
        logical_type: integer
        required: true
        min: 0
        default: 0
    entity_constraints:
      - A project-month has at most one draft.
      - Project, month, and version together identify one version.
      - A FINAL version has a submitter and a submitted time, and its rows and note are never changed.
      - A DRAFT version has no submitter and no submitted time.
    relationships:
      - name: rows
        target: ForecastRow
        cardinality: one-to-many
      - name: project
        target: Project
        cardinality: many-to-one
  - name: ForecastRow
    description: One headcount change on one forecast version.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: forecastVersionId
        logical_type: string
        required: true
        references: ForecastVersion.id
      - name: role
        logical_type: enum
        required: true
        allowed_values: [TL, DEV, QA, BA, SM]
      - name: technologyId
        logical_type: string
        required: true
        references: Technology.id
      - name: skills
        logical_type: string
        required: true
        max: 500
        default: ""
      - name: change
        logical_type: integer
        required: true
        constraints: non-zero whole number
      - name: probability
        logical_type: integer
        required: true
        min: 0
        max: 100
      - name: reason
        logical_type: enum
        required: true
        allowed_values: [NEW_PROJECT, EXISTING_ACCOUNT]
    entity_constraints:
      - A new row has no default probability.
      - Technology is a seeded technology. Free-text technology is not stored.
      - Skills may be empty. Skills are not used to pair demand.
    relationships:
      - name: version
        target: ForecastVersion
        cardinality: many-to-one
      - name: technology
        target: Technology
        cardinality: many-to-one
  - name: Project
    description: Owned by projects and baseline. Read here for the project and its baseline.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: active
        logical_type: boolean
        required: true
    entity_constraints:
      - An unknown or inactive project has no forecast that can be opened.
  - name: Technology
    description: Owned by the technology catalog. A forecast row must name a seeded technology.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: name
        logical_type: string
        required: true
        allowed_values: [.NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, Agile / Scrum]
```

## Summary

Each project-month can have submitted versions and at most one draft. Each version has rows. A row records role, technology, skills, a non-zero change, a probability, and a reason. Submitted versions stay unchanged when a later draft is revised.

## Assumptions & Open Questions

None.
