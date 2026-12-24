# Security Requirements — u2-projects-baseline

**Upstream:** `functional-spec.md`, `rules.md` (BR2.1–BR2.13), `requirements.md` (NFR2, NFR3, NFR4, NFR8), `contract-summary.md` (C2, C7, C11), `technology-stack.md`.
**Unit kind:** service — ProjectCatalog, TechnologyCatalog, ForecasterUI for Projects and Project baseline.

| ID | Requirement |
|---|---|
| NFR2.1 | Every projects, baseline, and technology request uses the existing session. An unauthenticated request returns 401 and no project data. |
| NFR2.2 | Every project decision is made on the server. Projects and Project baseline call `authorizePage` and `authorizeProject` before returning project data. A denied request returns 403 and no project data. |
| NFR2.3 | A Project Manager sees and opens only owned active projects. Management sees every active project and edits none. A user with no forecaster persona can open no projects page. Another Project Manager's project returns 403 and no project data. |
| NFR2.4 | Projects and baseline registers `registerProjectActivityProvider(provider: (projectId: string) => Promise<"active" \| "inactive" \| "unknown">)` when the application starts. Access owns that slot and asks it whether a project is active, inactive, or unknown. An inactive or unknown project returns 404 and no project data for every persona, including System Admin. |
| NFR2.5 | A technology request with a project identifier is refused unless the caller may view that project. A caller with no forecaster persona receives 403 and no technology data. |
| NFR2.6 | No route creates a project or edits a baseline. Projects and baseline writes no audit entry. The first Phoenix ownership is created by access when this unit asks. |
| NFR3.1 | Projects and Project baseline meet WCAG 2.1 AA. Every action is available by keyboard. Month status is not conveyed by color alone. |
| NFR4.1 | Projects and Project baseline are usable in current desktop Chrome, Edge, Firefox, and Safari. |
| NFR8.1 | Session secrets, password hashes, and Gemini credentials are not written to project responses or application logs. |

## Threat considerations

| Threat | Mitigation |
|---|---|
| A Project Manager opens another manager's project by URL | NFR2.2, NFR2.3 |
| A technology list is read for a project the caller cannot view | NFR2.5 |
| A user creates or edits a baseline | NFR2.6 |
| An inactive project appears in a list | NFR2.3, NFR2.4 |

## Assumptions & Open Questions

None.
