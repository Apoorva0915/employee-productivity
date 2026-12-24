# Entities — u2-projects-baseline

**Unit:** U2 `u2-projects-baseline` (kind: service)
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US2.1, US2.2, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

This unit owns Technology, SkillSuggestion, SkillAdjacency, Project, BaselineGroup, and BaselineRoleCount. It reads ProjectOwnership and does not create or change ownership itself. It reads the existing User only for the owner display name.

```yaml
entities:
  - name: Technology
    description: A seeded technology that a baseline group or a later forecast row may use.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: name
        logical_type: string
        required: true
        unique: true
        allowed_values: [.NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, Agile / Scrum]
    relationships:
      - name: skillSuggestions
        target: SkillSuggestion
        cardinality: one-to-many
      - name: baselineGroups
        target: BaselineGroup
        cardinality: one-to-many
  - name: SkillSuggestion
    description: A seeded skill suggestion for one technology.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: technologyId
        logical_type: string
        required: true
        references: Technology.id
      - name: skill
        logical_type: string
        required: true
    entity_constraints:
      - The pair of technology and skill is unique.
      - Skill text is stored unchanged, including commas, quotes, newlines, and non-ASCII characters.
  - name: SkillAdjacency
    description: A directed pair used later by the skill matcher.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: fromTechnologyId
        logical_type: string
        required: true
        references: Technology.id
      - name: toTechnologyId
        logical_type: string
        required: true
        references: Technology.id
      - name: effortDays
        logical_type: integer
        required: true
        min: 1
      - name: difficulty
        logical_type: enum
        required: true
        allowed_values: [Low, Medium, High]
    entity_constraints:
      - The seeded pairs are .NET to React (30 days, Medium), .NET to Java (20 days, Low), Manual Testing to Selenium (20 days, Medium), Angular to React (15 days, Low), Java to Python (25 days, Medium), and SQL Server to Power BI (15 days, Low).
      - A pair is directed. The reverse pair is not implied.
  - name: Project
    description: A provided project. No user creates a project or edits its baseline in the application.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: name
        logical_type: string
        required: true
      - name: account
        logical_type: string
        required: true
      - name: active
        logical_type: boolean
        required: true
        default: true
      - name: updatedAt
        logical_type: datetime
        required: true
        constraints: Last-updated time shown with the baseline.
    relationships:
      - name: baselineGroups
        target: BaselineGroup
        cardinality: one-to-many
      - name: ownership
        target: ProjectOwnership
        cardinality: one-to-one
    entity_constraints:
      - An inactive project is excluded from lists and reports and is not opened.
      - The demo project is Phoenix, account Enterprise Platform.
  - name: BaselineGroup
    description: One technology group on a project's baseline.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: projectId
        logical_type: string
        required: true
        references: Project.id
      - name: technologyId
        logical_type: string
        required: true
        references: Technology.id
      - name: skills
        logical_type: list of string
        required: true
        constraints: An empty list is allowed and is shown as "No skills specified".
      - name: updatedAt
        logical_type: datetime
        required: true
    relationships:
      - name: roleCounts
        target: BaselineRoleCount
        cardinality: one-to-many
    entity_constraints:
      - A project has at most one baseline group per technology.
      - Phoenix baseline technologies are Java, React, .NET, Manual Testing, and Python.
  - name: BaselineRoleCount
    description: Headcount for one role in one baseline group.
    attributes:
      - name: id
        logical_type: string
        required: true
        unique: true
      - name: baselineGroupId
        logical_type: string
        required: true
        references: BaselineGroup.id
      - name: role
        logical_type: enum
        required: true
        allowed_values: [TL, DEV, QA, BA, SM]
      - name: headcount
        logical_type: integer
        required: true
        min: 0
    entity_constraints:
      - Each baseline group stores all five roles. A role with no people is 0.
      - Phoenix counts are Java 1 Tech Lead and 2 Developers; React 3 Developers; .NET 1 Tech Lead and 4 Developers; Manual Testing 1 QA; Python 3 Developers.
  - name: ProjectOwnership
    description: Owned by access. Read here to name the owning Project Manager and to list owned projects.
    attributes:
      - name: projectId
        logical_type: string
        required: true
        unique: true
        references: Project.id
      - name: ownerUserId
        logical_type: string
        required: true
        references: User.id
    entity_constraints:
      - Projects and baseline asks access to create the first ownership and does not insert ownership itself.
```

## Summary

Technologies, skill suggestions, and directed adjacency pairs are seeded once. A project has baseline groups, and each group stores skills and headcount for all five roles. Ownership stays with access.

## Assumptions & Open Questions

None.
