# Functional Design Questions — u2-projects-baseline

## Q1. [Architect] What should Projects show for each forecast month before monthly forecasting is available?

A. Ask monthly forecasting for each month's status, submitted version, draft, no-change, and net change. When that contribution is absent, show every window month as Not started and do not fail the page.
B. Leave the month status blank until monthly forecasting is built.
C. Have projects and baseline store its own copy of each month's status.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Ask monthly forecasting for each month's status, submitted version, draft, no-change, and net change. When that contribution is absent, show every window month as Not started and do not fail the page.

## Q2. [Architect] Which records does projects and baseline create during the demo seed?

A. Create the technology list, skill suggestions, adjacency pairs, Project Phoenix, and its baseline. Ask access to create Phoenix ownership. Leave the first-month submission to monthly forecasting. Reseeding does not duplicate or overwrite existing records.
B. Create the project, the ownership, and the first-month submission in this unit.
C. Create the project only when a user asks for the demo.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Create the technology list, skill suggestions, adjacency pairs, Project Phoenix, and its baseline. Ask access to create Phoenix ownership. Leave the first-month submission to monthly forecasting. Reseeding does not duplicate or overwrite existing records.

## Q3. [Architect] How should a project name its owning Project Manager?

A. Use the owner's stored display name when one is set. Otherwise use the part of the email before @.
B. Show the owner's user identifier.
C. Leave the owner blank when no display name is stored.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Use the owner's stored display name when one is set. Otherwise use the part of the email before @.

## Q4. [Architect] What happens when a project cannot be opened?

A. A Project Manager who opens another Project Manager's project receives 403 and no project data. An unknown or inactive project returns not found and no project data. A user with no forecaster persona is refused.
B. Return an empty baseline for any project the caller cannot open.
C. Show every project to every signed-in user.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. A Project Manager who opens another Project Manager's project receives 403 and no project data. An unknown or inactive project returns not found and no project data. A user with no forecaster persona is refused.
