# Cross-Unit Traceability

## Verdict

**Pass** for ID coverage reported by `aidlc engine sensor-traceability --stage build-and-test`. The command reported `pass: true` and `uncovered: []`.

The earlier AC3.2.1 finding is closed. `ForecastMonthScreen.tsx` now offers Edit, and `forecast.component.test.tsx` saves an in-place edit through `PUT .../rows/{rowId}`.

Inputs: each unit's `code-generation-plan.md`, `unit-test-instructions.md`, and `code-summary.md`.

## Requirements and acceptance criteria

| ID | Covered | Owning unit | Target |
|---|---|---|---|
| FR1.1–FR1.6 | Yes | u1-access-personas | landing, access, nav, page-access |
| FR2.1–FR2.7 | Yes | u2-projects-baseline | projects service, screens, seed |
| FR3.1–FR3.12 | Yes | u3-monthly-forecast | forecast service, routes, month screen |
| FR4.1–FR4.3 | Yes | u4-tracker-report | tracker screen and routes |
| FR5.1–FR5.6 | Yes | u4-tracker-report | report service, screen, CSV |
| FR6.1–FR6.3 | Yes | u5-matcher-advisor | matcher service and advisor screen |
| FR7.1–FR7.5 | Yes | u5-matcher-advisor | advisor service, store, routes |
| FR8.1–FR8.5 | Yes | u1-access-personas | users screen and access service |
| FR9.1–FR9.3 | Yes | u1-access-personas | audit route, screen, migration |
| FR10 | Yes | u1-access-personas | existing tasks page and schema |
| FR11.1–FR11.4 | Yes | u4-tracker-report and shared screens | CSV and shared UI states |
| NFR1 | Yes | all units | unit NFR1.x performance requirements |
| NFR2 | Yes | all units | unit NFR2.x security requirements |
| NFR3 | Yes | all units | unit NFR3.1 |
| NFR4 | Yes | all units | unit NFR4.1; U1 notes the browser matrix was not run in code generation |
| NFR5 | Yes | all units | unit reliability requirements |
| NFR6 | Yes | u5-matcher-advisor | NFR6.1–NFR6.3 |
| NFR7 | Yes | u1-access-personas | AC10.1.1–AC10.1.4 |
| NFR8 | Yes | all units | unit NFR8.1 |
| NFR9 | Yes | u1-access-personas | AC10.1.1–AC10.1.4 |
| AC1.1.1–AC1.2.4 | Yes | u1-access-personas | landing, denied screen, shared UI; AC1.2.4 N/A for the browser matrix in code generation |
| AC2.1.1–AC2.2.4 | Yes | u2-projects-baseline | catalog, screens, seed; AC2.2.2 handed to u3 for the first-month demo submission |
| AC3.1.1–AC3.4.3 | Yes | u3-monthly-forecast | forecast service, month screen, and tests; AC3.2.1 service target is `forecast.ts`, and the screen now edits a draft row |
| AC4.1.1–AC5.2.4 | Yes | u4-tracker-report | tracker, report, CSV |
| AC6.1.1–AC7.1.7 | Yes | u5-matcher-advisor | matcher and advisor |
| AC8.1.1–AC9.1.5 | Yes | u1-access-personas | users and audit |
| AC10.1.1–AC11.1.3 | Yes | shared and per-unit screens | existing features and shared loading/empty/error states |

## Handed-off criteria

- AC2.2.2 was marked N/A by u2-projects-baseline because u3-monthly-forecast writes the first-month demo submission. U3 built that submission, so the handoff is closed.

## Uncovered elements

None reported by the sensor.

## Findings

- AC3.2.1 is now covered on the screen: Edit opens the row form and Save row PUTs the draft row. The component test `saves an in-place edit of a draft row` covers that path in jsdom.
- NFR1 U1–U5 latency was measured with 20-sample in-process Node checks.
- Chromium opened login, denied, Tasks, Projects, tracker, report, and advisor. jsdom still covers Users, Audit, Project baseline, and the forecast month. Edge, Firefox, and Safari did not run.
