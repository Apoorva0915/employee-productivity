# Contract Design Questions

## Q1. [Architect] What public API should the forecaster expose?

A. Add same-origin JSON routes under /api/forecaster in the existing application. The browser uses the existing session. There is no separate external API.
B. Expose a separate public API for outside systems.
C. Do not add API routes. Pages read the database directly.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Add same-origin JSON routes under /api/forecaster in the existing application. The browser uses the existing session. There is no separate external API.

## Q2. [Architect] How should units integrate with one another?

A. Units call in-process TypeScript functions owned by the provider unit. The browser calls the same-origin JSON routes.
B. Units call one another over HTTP.
C. Units share database tables directly.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Units call in-process TypeScript functions owned by the provider unit. The browser calls the same-origin JSON routes.

## Q3. [Architect] Who owns each contract?

A. The provider unit owns the contract for the data and actions it provides.
B. The consumer unit owns each contract.
C. One shared contract file is owned by no unit.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The provider unit owns the contract for the data and actions it provides.

## Q4. [Architect] How should contract changes be handled?

A. Keep one unversioned contract while the forecaster is delivered locally. Additive fields are allowed, and consumers ignore unknown fields. A breaking change is updated in the provider and every consumer in the same change.
B. Put a version in every route path.
C. Allow breaking changes without updating consumers.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Keep one unversioned contract while the forecaster is delivered locally. Additive fields are allowed, and consumers ignore unknown fields. A breaking change is updated in the provider and every consumer in the same change.

## Q5. [Architect] How should errors and timeouts behave?

A. Use the existing problem-details errors. Unauthenticated requests return 401. Forbidden requests return 403. Invalid input returns 400. A stale draft returns 409. The advisor returns unavailable within 30 seconds. Failed writes are not retried automatically.
B. Return a generic 500 for every failure.
C. Retry every failed request automatically.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Use the existing problem-details errors. Unauthenticated requests return 401. Forbidden requests return 403. Invalid input returns 400. A stale draft returns 409. The advisor returns unavailable within 30 seconds. Failed writes are not retried automatically.

## Q6. [Architect] How should the open Units Generation findings be settled in the contracts?

The Units Generation review left open which unit supplies the matcher result, forecast-month status, the AI log, and several shared behaviours.

A. Settle them as follows. The org report reads the matcher result from the skill matcher. The skill matcher reads submitted forecasts from monthly forecasting. Monthly forecasting adds forecast-month status to Projects and Project baseline and adds the demo submission. The advisor fills the AI log. Projects and baseline supplies owned-project names on Users & roles. Access computes the forecast window. Tracker and org report adds the Submission tracker count to the shared navigation. Every unit enforces access, keyboard, and desktop-browser rules on its own screens and routes. Monthly forecasting writes the audit entry in the same transaction as each forecast change. The advisor refuses personal data in the editable advisor draft. Every unit keeps existing productivity features working and uses Prisma migrations. Access builds the shared status chip, confirmation dialog, data table, and feedback banner.
B. Leave those findings for implementation.
C. Merge the units into one unit.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Settle them as follows. The org report reads the matcher result from the skill matcher. The skill matcher reads submitted forecasts from monthly forecasting. Monthly forecasting adds forecast-month status to Projects and Project baseline and adds the demo submission. The advisor fills the AI log. Projects and baseline supplies owned-project names on Users & roles. Access computes the forecast window. Tracker and org report adds the Submission tracker count to the shared navigation. Every unit enforces access, keyboard, and desktop-browser rules on its own screens and routes. Monthly forecasting writes the audit entry in the same transaction as each forecast change. The advisor refuses personal data in the editable advisor draft. Every unit keeps existing productivity features working and uses Prisma migrations. Access builds the shared status chip, confirmation dialog, data table, and feedback banner.

## Consolidated Summary Confirmation

- The forecaster adds same-origin JSON routes under /api/forecaster in the existing application. The browser uses the existing session.
- Units call in-process TypeScript functions owned by the provider unit. The browser calls those JSON routes.
- The provider unit owns the contract for the data and actions it provides.
- One unversioned contract is kept while the forecaster is delivered locally. Additive fields are allowed, and consumers ignore unknown fields. A breaking change is updated in the provider and every consumer in the same change.
- Errors use the existing problem-details shape. Unauthenticated requests return 401. Forbidden requests return 403. Invalid input returns 400. A stale draft returns 409. The advisor returns unavailable within 30 seconds. Failed writes are not retried automatically.
- The org report reads the matcher result from the skill matcher. The skill matcher reads submitted forecasts from monthly forecasting. Monthly forecasting adds forecast-month status to Projects and Project baseline and adds the demo submission. The advisor fills the AI log. Projects and baseline supplies owned-project names on Users & roles. Access computes the forecast window. Tracker and org report adds the Submission tracker count to the shared navigation.
- Every unit enforces access, keyboard, and desktop-browser rules on its own screens and routes, keeps existing productivity features working, and uses Prisma migrations. Monthly forecasting writes the audit entry in the same transaction as each forecast change. The advisor refuses personal data in the editable advisor draft. Every unit keeps existing productivity features working and uses Prisma migrations. Access builds the shared status chip, confirmation dialog, data table, and feedback banner.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
