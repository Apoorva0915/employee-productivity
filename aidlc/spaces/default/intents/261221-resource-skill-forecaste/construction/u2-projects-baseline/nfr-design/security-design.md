# Security Design — u2-projects-baseline

**Upstream:** `security-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Defense in depth

Every projects, baseline, and technology route calls the existing access module before returning project data. [Q1] [NFR2.2]

The existing session identifies the user. An unauthenticated request returns 401 and no project data. [NFR2.1]

## Authorization

`GET /api/forecaster/projects` calls `authorizePage(userId, "projects")`. The list then includes only active projects the caller may view. [NFR2.3]

`GET /api/forecaster/projects/{projectId}` calls `authorizePage(userId, "projects")`. The project route then asks the activity provider this unit registers. If the project is inactive or unknown, the route returns 404 and no project data for every persona, including System Admin, before any baseline is read. This 404 lives in the project route, so it does not depend on `authorizeProject` returning 404. After that check, the route calls `authorizeProject(userId, projectId, "view")`. Another Project Manager's active project returns 403 and no project data.

Projects and baseline registers `registerProjectActivityProvider(provider: (projectId: string) => Promise<"active" | "inactive" | "unknown">)` when the application starts. Access owns that slot. [NFR2.4]

`GET /api/forecaster/technologies` without a project identifier calls `authorizePage(userId, "projects")`, because only a forecaster persona may read the catalog. A caller with no forecaster persona receives 403. When a project identifier is present, the technologies route asks the same registered activity provider and returns 404 with no technology payload for an inactive or unknown project, for every persona including System Admin. Only after that check does the route call `authorizeProject`. This 404 does not depend on `authorizeProject`. [NFR2.5]

## Writes

No route creates a project or edits a baseline. Projects and baseline writes no audit entry. The seed asks access to create the first Phoenix ownership. [NFR2.6]

## Input and secrets

Project route inputs are validated with Zod. Session secrets, password hashes, and Gemini credentials stay out of project responses and application logs. [NFR8.1]

## Screens

Projects and Project baseline meet WCAG 2.1 AA. Controls are keyboard-operable. Month status shows text beside any status color. Both screens work in current desktop Chrome, Edge, Firefox, and Safari. [NFR3.1, NFR4.1]

## Threat → control map

| Threat | Control |
|---|---|
| Open another manager's project by URL | Server authorization before any project data |
| Read technologies for a project the caller cannot view | Activity provider, then `authorizeProject`, when a project is named |
| Create or edit a baseline | No create or edit route |
| See an inactive project | Activity provider and 404 for every persona on the project route and the technologies route |
