# Unit of Work

**Upstream:** `components.md`, `decisions.md`, `requirements.md`, `stories.md`, `mockups.md`, and `interaction-spec.md`.
**Plan:** Feature slices inside the existing application. [Q1] [Q2] [Q5]

## Unit index

| Unit ID | Directory | Kind | Complexity | Deploy |
|---|---|---|---|---|
| U1 | u1-access-personas | service | L | Embedded in the existing Next.js application |
| U2 | u2-projects-baseline | service | M | Embedded in the existing Next.js application |
| U3 | u3-monthly-forecast | service | L | Embedded in the existing Next.js application |
| U4 | u4-tracker-report | service | L | Embedded in the existing Next.js application |
| U5 | u5-matcher-advisor | service | L | Embedded in the existing Next.js application |

## U1 — u1-access-personas

- **Kind:** service
- **Description:** Access, personas, ownership, audit, and the shared navigation.
- **Boundaries:** Owns ForecasterAccess, AuditLog, and the navigation changes to ExistingShell. ExistingIdentity remains the only sign-in.
- **Responsibilities:** Deliver persona landing after sign-in, Access denied, Users & roles, and Audit & AI log. The access unit supplies the persona, the forecaster links, and the forecast window to the shared header, including on productivity pages, without the shell calling access itself. Sign-in uses that access decision to choose the persona home and an allowed internal return path. The audit-trail read is authorized before it is returned. A user with no forecaster persona is named by the part of the email before @. Access records the page-level persona permissions. [Q6]
- **Components:** ForecasterAccess, AuditLog, ExistingShell, ExistingIdentity, ForecasterUI for Users & roles, Audit & AI log, and Access denied.
- **Deployment:** Embedded in the existing Next.js application.
- **Complexity:** L
- **Notes:** Existing employee, manager, and pilot_admin roles stay. Every pilot_admin is System Admin.

## U2 — u2-projects-baseline

- **Kind:** service
- **Description:** Provided projects and baselines.
- **Boundaries:** Owns ProjectCatalog and TechnologyCatalog.
- **Responsibilities:** Deliver Projects and Project baseline. The demo seed is coordinated so each record is created by the component that owns it, and reseeding does not move the demo submission. Project catalog does not write the audit log. [Q6]
- **Components:** ProjectCatalog, TechnologyCatalog, ForecasterUI for Projects and Project baseline.
- **Deployment:** Embedded in the existing Next.js application.
- **Complexity:** M
- **Notes:** No user can create a project or edit a baseline.

## U3 — u3-monthly-forecast

- **Kind:** service
- **Description:** Monthly forecasting.
- **Boundaries:** Owns Forecast.
- **Responsibilities:** Deliver the forecast month, add people, edit and remove rows, month note, submit, and revise. Forecast refuses a later submitted month that would go below zero, and refuses personal data in the month note and skills. [Q6]
- **Components:** Forecast, ForecasterUI for the forecast month.
- **Deployment:** Embedded in the existing Next.js application.
- **Complexity:** L
- **Notes:** A submitted version is never changed.

## U4 — u4-tracker-report

- **Kind:** service
- **Description:** Submission tracker and org report.
- **Boundaries:** Owns Reporting.
- **Responsibilities:** Deliver the submission tracker, org report, and CSV export. The tracker can see whether a month has a draft. [Q6]
- **Components:** Reporting, ForecasterUI for Submission tracker and Org report.
- **Deployment:** Embedded in the existing Next.js application.
- **Complexity:** L
- **Notes:** The org report counts only the latest submitted version of each project-month.

## U5 — u5-matcher-advisor

- **Kind:** service
- **Description:** Skill matcher and advisor.
- **Boundaries:** Owns SkillMatcher and Advisor.
- **Responsibilities:** Deliver Reskill vs hire advisor. The matcher uses only the latest submitted version of each project-month. Advisor rejects output that is not a summary, recommendations, and training outline, and does not store the Gemini credential. [Q6]
- **Components:** SkillMatcher, Advisor, ForecasterUI for Reskill vs hire advisor.
- **Deployment:** Embedded in the existing Next.js application.
- **Complexity:** L
- **Notes:** Accepting an advisor draft does not change forecast rows.

## Assumptions & Open Questions

None.
