# Logical Components — u2-projects-baseline

**Upstream:** `functional-spec.md`, `contract-summary.md`, `tech-stack-decisions.md`.

## Component inventory

| Component | Responsibility |
|---|---|
| Project catalog | Visible projects, baselines, and owned-project names |
| Technology catalog | Technologies, skill suggestions, and adjacency |
| Project activity provider | Active, inactive, or unknown for one project |
| Month-status reader | Asks the forecast contribution for month status |
| Project routes | Projects, project baseline, and technologies |
| Project screens | Projects and Project baseline |

## Isolation strategy

The project catalog calls the existing access module and does not write ownership or audit entries. It registers its seed contribution, owned-project names, and project activity when the application starts. A database failure fails closed for project reads. Existing productivity pages keep working. [NFR7.1]

## Mapping to infrastructure (later)

The project catalog uses the existing Next.js application and the existing local PostgreSQL database.
