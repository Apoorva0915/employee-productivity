# Delivery Planning Questions

## Q1. [Delivery] What should we build first?

A. Build access and personas first, then follow the approved dependency order. Access is the riskiest shared foundation.
B. Build the advisor first.
C. Build all units together in one pass.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Build access and personas first, then follow the approved dependency order. Access is the riskiest shared foundation.

## Q2. [Delivery] Should we score and rank the work with a formal model?

A. Use a light risk-first order along the approved dependency chain. Do not use a numeric score.
B. Use a numeric WSJF score.
C. Do not rank the work.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Use a light risk-first order along the approved dependency chain. Do not use a numeric score.

## Q3. [Delivery] How big should one Bolt be?

A. One Unit of Work per Bolt.
B. Bundle several Units into one Bolt.
C. Cut thin slices across Units.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. One Unit of Work per Bolt.

## Q4. [Delivery] Can several Bolts be built at the same time?

A. Build the Bolts one after another, in the approved dependency order.
B. Build several Bolts at the same time.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Build the Bolts one after another, in the approved dependency order.

## Q5. [Delivery] Is anything outside this team going to hold us up?

A. Local PostgreSQL through Docker Compose and the existing Gemini credential are the only outside dependencies. Tests mock Gemini. The matcher remains usable if Gemini is unavailable.
B. Wait for another team to provide forecaster data before building.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Local PostgreSQL through Docker Compose and the existing Gemini credential are the only outside dependencies. Tests mock Gemini. The matcher remains usable if Gemini is unavailable.

## Q6. [Delivery] How should the open Contract Design findings be settled?

A. Settle them in this delivery plan. Password login, SSO callback, and registration all follow the access landing path. Keep the approved unit order, and have tracker and org report own a matcher slot that the skill matcher fills. Later units register their contributions when the application starts, and an absent provider leaves that contribution empty or unavailable. Project month status includes submitted version, no-change, and net change. Forecast month includes submitter and submission time. The org report includes the 3-month total. An unavailable advisor draft returns 503. The advisor uses its own Gemini call with a 30-second limit. The AI log includes tool calls and the prompt. The tracker count is the number of active projects that have not submitted the first month of the forecast window. CSV sections are named. A failed forecast save returns 503 and leaves the saved draft unchanged.
B. Leave those findings for implementation without recording them.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Settle them in this delivery plan. Password login, SSO callback, and registration all follow the access landing path. Keep the approved unit order, and have tracker and org report own a matcher slot that the skill matcher fills. Later units register their contributions when the application starts, and an absent provider leaves that contribution empty or unavailable. Project month status includes submitted version, no-change, and net change. Forecast month includes submitter and submission time. The org report includes the 3-month total. An unavailable advisor draft returns 503. The advisor uses its own Gemini call with a 30-second limit. The AI log includes tool calls and the prompt. The tracker count is the number of active projects that have not submitted the first month of the forecast window. CSV sections are named. A failed forecast save returns 503 and leaves the saved draft unchanged.
