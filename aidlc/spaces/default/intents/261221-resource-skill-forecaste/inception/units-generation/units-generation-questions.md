# Units Generation Questions

## Q1. [Architect] How should the forecaster work be grouped into units?

A. Group by feature slice inside the existing application. Each unit delivers its domain logic and its screens together.
B. Group by technical layer, with one unit for all domain logic and another for all screens.
C. Put the whole forecaster in one unit.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Group by feature slice inside the existing application. Each unit delivers its domain logic and its screens together.

## Q2. [Architect] How fine-grained should those units be?

A. Five units: access and personas, projects and baseline, monthly forecasting, tracker and org report, and skill matcher and advisor.
B. One unit for each domain component.
C. Two units: forecasting, and everything else.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Five units: access and personas, projects and baseline, monthly forecasting, tracker and org report, and skill matcher and advisor.

## Q3. [Architect] How should units depend on one another?

A. A unit depends only on the units its own code needs. Independent units may be built at the same time.
B. Every unit depends on the unit before it, so no two units can be built at the same time.
C. No unit depends on another.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. A unit depends only on the units its own code needs. Independent units may be built at the same time.

## Q4. [Architect] How should units call one another?

A. Units call one another through in-process domain modules in the existing application. The browser calls the existing application's API.
B. Each unit exposes a separate network service.
C. Units communicate only through shared database tables.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Units call one another through in-process domain modules in the existing application. The browser calls the existing application's API.

## Q5. [Architect] How should the forecaster be deployed?

A. Keep one existing Next.js application. The forecaster units are delivered together with the existing application, manually and locally.
B. Deploy the forecaster as a separate application.
C. Deploy each unit on its own.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Keep one existing Next.js application. The forecaster units are delivered together with the existing application, manually and locally.

## Q6. [Architect] How should the open Domain Design findings be settled?

The Domain Design review left open who supplies the persona on productivity pages, how sign-in chooses the persona home, who seeds the demo, audit-read access, tracker draft status, matcher versions, and several forecast and advisor rules.

A. Settle them as follows. The access unit supplies the persona, the forecaster links, and the forecast window to the shared header on productivity pages, without the shell calling access itself. Sign-in uses that access decision to choose the persona home and an allowed internal return path. The demo seed is coordinated so each record is created by the component that owns it, and reseeding does not move the demo submission. The audit-trail read is authorized before it is returned. The tracker can see whether a month has a draft. The matcher uses only the latest submitted version of each project-month. Forecast refuses a later submitted month that would go below zero, and refuses personal data in the month note and skills. A user with no forecaster persona is named by the part of the email before @. Project catalog does not write the audit log. Access records the page-level persona permissions. Advisor rejects output that is not a summary, recommendations, and training outline, and does not store the Gemini credential.
B. Leave those findings for implementation.
C. Redesign the domain components.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Settle them as follows. The access unit supplies the persona, the forecaster links, and the forecast window to the shared header on productivity pages, without the shell calling access itself. Sign-in uses that access decision to choose the persona home and an allowed internal return path. The demo seed is coordinated so each record is created by the component that owns it, and reseeding does not move the demo submission. The audit-trail read is authorized before it is returned. The tracker can see whether a month has a draft. The matcher uses only the latest submitted version of each project-month. Forecast refuses a later submitted month that would go below zero, and refuses personal data in the month note and skills. A user with no forecaster persona is named by the part of the email before @. Project catalog does not write the audit log. Access records the page-level persona permissions. Advisor rejects output that is not a summary, recommendations, and training outline, and does not store the Gemini credential.

## Consolidated Summary Confirmation

- Q1, unit boundaries: A. Group by feature slice inside the existing application. Each unit delivers its domain logic and its screens together.
- Q2, unit granularity: A. Five units: access and personas, projects and baseline, monthly forecasting, tracker and org report, and skill matcher and advisor.
- Q3, dependencies: A. A unit depends only on the units its own code needs. Independent units may be built at the same time.
- Q4, integration: A. Units call one another through in-process domain modules in the existing application. The browser calls the existing application's API.
- Q5, deployment: A. Keep one existing Next.js application. The forecaster units are delivered together with the existing application, manually and locally.
- Q6, open domain findings: A. Settle them as follows. The access unit supplies the persona, the forecaster links, and the forecast window to the shared header on productivity pages, without the shell calling access itself. Sign-in uses that access decision to choose the persona home and an allowed internal return path. The demo seed is coordinated so each record is created by the component that owns it, and reseeding does not move the demo submission. The audit-trail read is authorized before it is returned. The tracker can see whether a month has a draft. The matcher uses only the latest submitted version of each project-month. Forecast refuses a later submitted month that would go below zero, and refuses personal data in the month note and skills. A user with no forecaster persona is named by the part of the email before @. Project catalog does not write the audit log. Access records the page-level persona permissions. Advisor rejects output that is not a summary, recommendations, and training outline, and does not store the Gemini credential.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
