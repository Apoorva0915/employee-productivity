# Refined Mockups Questions

These questions refine the approved rough mockups. Earlier answers already settled the screens, the Project Forecaster layout, desktop browsers, WCAG 2.1 AA, and showing productivity links beside the forecaster links. The refined mockups also correct the open rough-mockup findings: the advisor is not called a later phase, Users & roles can reassign project ownership, matcher labels are Redeploy, Reskill, Hire, and Unclassified, every free-text field warns against personal data, and each role tile says that After includes earlier submitted months.

## Q1. [Design] How should the forecaster left menu sit with the existing top header?

The rough mockups use the Project Forecaster frame: a top bar and a left menu. The existing Employee Productivity Assistant uses one top header with Tasks, Daily summary, Weekly summary, and Admin. The approved requirement that the shared menu shows productivity links together with forecaster links (FR1.4) does not say which frame carries those links.

A. Keep the existing top header on every signed-in page, and put both the productivity links and the allowed forecaster links in that header. Forecaster pages also show the Project Forecaster left menu with those same links. Existing productivity pages keep their current top-header-only layout.
B. Replace the existing top header on every page with the Project Forecaster top bar and left menu.
C. Use only the existing top header, with no left menu on forecaster pages.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Keep the existing top header on every signed-in page, and put both the productivity links and the allowed forecaster links in that header. Forecaster pages also show the Project Forecaster left menu with those same links. Existing productivity pages keep their current top-header-only layout.

## Q2. [Design] Which visual style should the forecaster screens use?

The existing app uses a modern minimal style with teal accents, white cards, and the Outfit and Fraunces typefaces. The Project Forecaster screens use a denser table layout.

A. Keep the Project Forecaster screen structure, and style the forecaster screens with the existing Employee Productivity Assistant colours, type, buttons, cards, fields, and banners.
B. Copy the Project Forecaster colours and type onto the forecaster screens.
C. Restyle both the existing productivity screens and the forecaster screens.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Keep the Project Forecaster screen structure, and style the forecaster screens with the existing Employee Productivity Assistant colours, type, buttons, cards, fields, and banners.

## Q3. [Design] How should forecast rows be added, edited, saved, and submitted?

A. Add people and Edit row open a dialog on the forecast month page. Confirming that dialog saves the rows on the draft. The month note is saved with Save draft. Submitting a month, removing a row, rejecting an advisor draft, and reassigning a project each ask for confirmation in an accessible dialog. Leaving with an unsaved note or an open unsaved row form warns before discarding that input. Submitting also saves an unsaved valid note first.
B. Edit rows directly inside the table cells, and save every change automatically.
C. Use a multi-step wizard for each forecast row.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Add people and Edit row open a dialog on the forecast month page. Confirming that dialog saves the rows on the draft. The month note is saved with Save draft. Submitting a month, removing a row, rejecting an advisor draft, and reassigning a project each ask for confirmation in an accessible dialog. Leaving with an unsaved note or an open unsaved row form warns before discarding that input. Submitting also saves an unsaved valid note first.

## Q4. [Design] Which states must each forecaster screen show?

A. Every forecaster screen shows loading, empty, error, populated, and partial states. Loading keeps the shape of the content. An error says what failed and offers Retry, and is never shown as an empty result. Read-only, locked, conflict, and permission states are stated in text.
B. Show only the populated state, and handle other states during implementation.
C. Use one shared error page for every failure.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Every forecaster screen shows loading, empty, error, populated, and partial states. Loading keeps the shape of the content. An error says what failed and offers Retry, and is never shown as an empty result. Read-only, locked, conflict, and permission states are stated in text.

## Q5. [Design] How should forecaster pages adapt on narrower desktop windows?

Desktop browsers are already required. The existing content area is at most 920px wide, and the Project Forecaster frame is up to 1280px.

A. Forecaster pages use a content width up to 1280px. Existing productivity pages keep their current width. Below 1024px the left menu moves under the header and wraps, role tiles wrap, and wide tables scroll inside their own region. At 200% browser zoom every forecaster action stays reachable. No mobile-specific layout is added.
B. Keep the existing 920px content width on forecaster pages.
C. Add a separate mobile layout for the forecaster.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Forecaster pages use a content width up to 1280px. Existing productivity pages keep their current width. Below 1024px the left menu moves under the header and wraps, role tiles wrap, and wide tables scroll inside their own region. At 200% browser zoom every forecaster action stays reachable. No mobile-specific layout is added.

## Q6. [Design] How should Users & roles change a persona and reassign a project?

A. Each user row shows the persona choices in place: No forecaster persona, Project Manager, and Management. A pilot_admin row shows System Admin as fixed. Each owned project has a Reassign button that opens a dialog listing the other Project Managers, and the reassignment is confirmed before it is saved.
B. Persona changes and reassignment are done on a separate page for each user.
C. Reassignment is done from the project page only.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Each user row shows the persona choices in place: No forecaster persona, Project Manager, and Management. A pilot_admin row shows System Admin as fixed. Each owned project has a Reassign button that opens a dialog listing the other Project Managers, and the reassignment is confirmed before it is saved.

## Q7. [Design] How should Management review an advisor draft?

A. The matcher output stays on the advisor page. The draft appears below it. Edit draft makes the draft editable in place. Accept, Accept with edits, and Reject are separate buttons. Accept with edits is available only after the draft text has been changed.
B. Open the advisor draft on its own page.
C. Accept the draft automatically when it is generated.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The matcher output stays on the advisor page. The draft appears below it. Edit draft makes the draft editable in place. Accept, Accept with edits, and Reject are separate buttons. Accept with edits is available only after the draft text has been changed.

## Q8. [Design] How should report filters and the org-report tables behave?

A. Filters sit above the report and apply as soon as they change. A Clear filters action restores All. Export CSV uses the filters currently selected. Wide report tables scroll inside their own region rather than widening the page.
B. Filters apply only after an Apply button.
C. Show the report as charts only.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Filters sit above the report and apply as soon as they change. A Clear filters action restores All. Export CSV uses the filters currently selected. Wide report tables scroll inside their own region rather than widening the page.

## Consolidated Summary Confirmation

- Q1, navigation frame: A. Keep the existing top header on every signed-in page, and put both the productivity links and the allowed forecaster links in that header. Forecaster pages also show the Project Forecaster left menu with those same links. Existing productivity pages keep their current top-header-only layout.
- Q2, visual style: A. Keep the Project Forecaster screen structure, and style the forecaster screens with the existing Employee Productivity Assistant colours, type, buttons, cards, fields, and banners.
- Q3, forecast row editing: A. Add people and Edit row open a dialog on the forecast month page. Confirming that dialog saves the rows on the draft. The month note is saved with Save draft. Submitting a month, removing a row, rejecting an advisor draft, and reassigning a project each ask for confirmation in an accessible dialog. Leaving with an unsaved note or an open unsaved row form warns before discarding that input. Submitting also saves an unsaved valid note first.
- Q4, screen states: A. Every forecaster screen shows loading, empty, error, populated, and partial states. Loading keeps the shape of the content. An error says what failed and offers Retry, and is never shown as an empty result. Read-only, locked, conflict, and permission states are stated in text.
- Q5, narrower desktop windows: A. Forecaster pages use a content width up to 1280px. Existing productivity pages keep their current width. Below 1024px the left menu moves under the header and wraps, role tiles wrap, and wide tables scroll inside their own region. At 200% browser zoom every forecaster action stays reachable. No mobile-specific layout is added.
- Q6, personas and reassignment: A. Each user row shows the persona choices in place: No forecaster persona, Project Manager, and Management. A pilot_admin row shows System Admin as fixed. Each owned project has a Reassign button that opens a dialog listing the other Project Managers, and the reassignment is confirmed before it is saved.
- Q7, advisor review: A. The matcher output stays on the advisor page. The draft appears below it. Edit draft makes the draft editable in place. Accept, Accept with edits, and Reject are separate buttons. Accept with edits is available only after the draft text has been changed.
- Q8, report filters: A. Filters sit above the report and apply as soon as they change. A Clear filters action restores All. Export CSV uses the filters currently selected. Wide report tables scroll inside their own region rather than widening the page.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
