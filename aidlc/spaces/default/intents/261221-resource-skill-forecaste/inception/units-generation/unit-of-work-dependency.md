# Unit of Work Dependencies

**Upstream:** `components.md`, `decisions.md`, `requirements.md`, and `stories.md`.

## Dependency DAG

```yaml
units:
  - name: u1-access-personas
    kind: service
    depends_on: []
  - name: u2-projects-baseline
    kind: service
    depends_on: [u1-access-personas]
  - name: u3-monthly-forecast
    kind: service
    depends_on: [u2-projects-baseline]
  - name: u4-tracker-report
    kind: service
    depends_on: [u3-monthly-forecast]
  - name: u5-matcher-advisor
    kind: service
    depends_on: [u4-tracker-report]
```

```mermaid
flowchart LR
  u2-projects-baseline --> u1-access-personas
  u3-monthly-forecast --> u2-projects-baseline
  u4-tracker-report --> u3-monthly-forecast
  u5-matcher-advisor --> u4-tracker-report
```

Text fallback: Projects and baseline depends on access and personas. Monthly forecasting depends on projects and baseline. Tracker and org report depends on monthly forecasting. Skill matcher and advisor depends on tracker and org report.

## Integration points

| From | To | Integration |
|---|---|---|
| u2-projects-baseline | u1-access-personas | In-process access checks and ownership |
| u3-monthly-forecast | u2-projects-baseline | In-process project and baseline reads |
| u4-tracker-report | u3-monthly-forecast | In-process forecast reads |
| u5-matcher-advisor | u4-tracker-report | In-process submitted-forecast reads |

## Parallel development

The approved plan is a chain, so no two of these units are independent of each other.

## Assumptions & Open Questions

None.
