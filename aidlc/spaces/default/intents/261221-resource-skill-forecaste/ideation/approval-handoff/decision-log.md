# Decision Log

## Upstream Context

This log records the Ideation decisions from `intent-statement.md`, `stakeholder-map.md`, `feasibility-assessment.md`, `constraint-register.md`, `scope-document.md`, `intent-backlog.md`, `team-assessment.md`, and `wireframes.md`.

## Decisions

| ID | Stage | Decision |
|---|---|---|
| D-01 | Intent Capture | The problem is that the organisation lacks one place where Project Managers record monthly headcount changes by technology and role, and where Management can see an org-wide view. |
| D-02 | Intent Capture | The customers are internal Project Managers, Management, and Admins. Existing employees and managers are also stakeholders. |
| D-03 | Intent Capture | The person requesting the integration decides scope and priority. |
| D-04 | Intent Capture | Management needs the org-wide forecast report and CSV export. No separate development communication cadence is required. |
| D-05 | Intent Capture | Existing productivity features remain unchanged and available. The first version includes the AI advisor and skill matcher. |
| D-06 | Feasibility | Integrate with the existing application's users, login, and database, and match the behavior of the Project Forecaster folder. |
| D-07 | Feasibility | The audit log records every change and cannot be edited. Forecast notes and other free text must not contain personal data. No named regulation applies. |
| D-08 | Feasibility | Build the forecaster in the existing application. |
| D-09 | Feasibility | Delivery is manual and local. |
| D-10 | Feasibility | Existing productivity features must keep working. |
| D-11 | Feasibility | The advisor uses the Gemini integration already configured in this project. |
| D-12 | Feasibility | Use the existing login and session, and add Project Manager and Management alongside the existing roles. |
| D-13 | Market Research | Skipped because the forecaster is an internal tool. |
| D-14 | Scope Definition | All listed forecaster features are in scope and must-have, including the AI advisor and skill matcher. |
| D-15 | Scope Definition | Build in dependency-first order. Delivery has no fixed deadline. |
| D-16 | Scope Definition | The matcher labels each pair Redeploy, Reskill, Hire, or Unclassified. Management can edit, accept, or reject the advisor draft, which is unused until accepted. |
| D-17 | Scope Definition | Existing users keep their roles. The existing pilot_admin acts as the forecaster System Admin. |
| D-18 | Scope Definition | Projects and baselines are provided in advance, and users view them without creating projects. This replaces the earlier intent success criterion that Project Managers can create projects. |
| D-19 | Team Formation | One person works through the backlog in dependency order with AI assistance and decides scope, priority, and approval. |
| D-20 | Rough Mockups | Use the Project Forecaster screens and landing pages, and keep existing productivity screens. |
| D-21 | Rough Mockups | Use the Project Forecaster layout and visual style, for desktop browsers, with WCAG 2.1 AA. |
| D-22 | Rough Mockups | Show existing productivity links together with the forecaster links each persona can open. |
| D-23 | Rough Mockups | Approved with five open review findings, R-01 to R-05, accepted as risk. |
| D-24 | Approval & Handoff | Carry the feasibility risks and the five open mockup findings into the handoff for later stages to resolve. [Q2] |
| D-25 | Approval & Handoff | Go: proceed to Inception with the approved ideation decisions. [Q7] |

## Assumptions & Open Questions

None.
