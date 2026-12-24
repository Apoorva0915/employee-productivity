# User Stories Planning Questions

## Plan

- **Persona development approach:** Project Manager, Management, System Admin, and the existing employee and manager who keep the productivity features.
- **Story format:** As a [persona], I want [goal], so that [benefit], with Given/When/Then acceptance criteria.
- **Story prioritization:** MoSCoW. Every approved forecaster feature is Must Have.
- **Breakdown approach:** By feature area, one vertical slice per user goal.

The open review findings from Requirements Analysis are settled by the questions below.

## Q1. [Product] Which personas should the stories cover?

The forecaster adds Project Manager and Management beside the existing employee, manager, and pilot_admin roles. The existing pilot_admin acts as System Admin.

A. Cover Project Manager, Management, System Admin, and the existing employee and manager who keep the productivity features.
B. Cover only Project Manager, Management, and System Admin.
C. Cover every existing employee as a forecaster user.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Cover Project Manager, Management, System Admin, and the existing employee and manager who keep the productivity features.

## Q2. [Product] How should the stories be broken down?

A. By feature area, with one vertical slice for each user goal, such as submitting a forecast month or exporting the org report.
B. One large story for each persona.
C. One story for every requirement.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. By feature area, with one vertical slice for each user goal, such as submitting a forecast month or exporting the org report.

## Q3. [Product] How should the skill matcher pair released people with demand?

The approved requirements name Redeploy, Reskill, Hire, and Unclassified, but they do not say which release is chosen when more than one release of the same role exists.

A. Match the Project Forecaster. For each demanded person, prefer a release of the same role and the same technology (Redeploy), then a directed adjacency pair (Reskill), then any other release of that role (Unclassified), otherwise Hire. Each released person is used once. Releases from any month in the forecast window can cover demand. Skills do not change the pairing. The org-report signal uses the matcher result computed on all submitted rows, then shows the labels for the filtered demand.
B. Pair only releases from the same month, and let skills decide the pairing.
C. Let the AI advisor choose the pairings.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Match the Project Forecaster. For each demanded person, prefer a release of the same role and the same technology (Redeploy), then a directed adjacency pair (Reskill), then any other release of that role (Unclassified), otherwise Hire. Each released person is used once. Releases from any month in the forecast window can cover demand. Skills do not change the pairing. The org-report signal uses the matcher result computed on all submitted rows, then shows the labels for the filtered demand.

## Q4. [Product] Which technologies can a forecast row use?

The Phoenix demo baseline in the Project Forecaster seed stores the QA group's technology as Manual Testing. The approved requirements called that group QA.

A. Use the seeded technology list from the Project Forecaster: .NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, and Agile / Scrum. The Phoenix QA group uses Manual Testing. Offer skill suggestions from that technology's baseline skills and seeded skill list.
B. Allow free-text technology names.
C. Name the Phoenix QA group's technology QA.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Use the seeded technology list from the Project Forecaster: .NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, and Agile / Scrum. The Phoenix QA group uses Manual Testing. Offer skill suggestions from that technology's baseline skills and seeded skill list.

## Q5. [Product] How is a negative projected headcount decided?

Earlier you decided to reject a release that would make the projected headcount for that role and technology negative.

A. Projected headcount is the baseline plus the net of the latest submitted earlier months plus the rows of the draft being saved, for that role and technology. Also refuse the save when a later submitted month for that role and technology would go below zero.
B. Check only the month being saved, ignoring earlier and later months.
C. Allow later submitted months to go below zero if the current month stays at zero or above.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Projected headcount is the baseline plus the net of the latest submitted earlier months plus the rows of the draft being saved, for that role and technology. Also refuse the save when a later submitted month for that role and technology would go below zero.

## Q6. [Product] Can a pilot_admin also hold Project Manager or Management?

Earlier you decided that every pilot_admin is the forecaster System Admin, and that a System Admin can assign or clear Project Manager or Management.

A. Users & roles cannot assign Project Manager or Management to a pilot_admin. A pilot_admin stays System Admin, with full forecaster access.
B. A pilot_admin can also hold Project Manager or Management, and System Admin access still wins.
C. A pilot_admin can also hold Project Manager or Management, and that assigned persona wins.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Users & roles cannot assign Project Manager or Management to a pilot_admin. A pilot_admin stays System Admin, with full forecaster access.

## Q7. [Product] What happens when a forecast month leaves the rolling window?

A. The month stays stored and can still be viewed, but it cannot be edited. Seeding again does not move or recreate the demo submission after the window has moved.
B. The month is deleted when it leaves the window.
C. Seeding again recreates the demo submission on the new first month.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The month stays stored and can still be viewed, but it cannot be edited. Seeding again does not move or recreate the demo submission after the window has moved.

## Q8. [Product] How should the remaining open details be settled in the stories?

The remaining open review findings cover a revision draft on a submitted month, advisor edits and decisions in the audit log, CSV escaping of negative numbers, the advisor-run limit, the phone-number pattern, and desktop-browser checks.

A. A month that already has a submitted version stays submitted while its revision draft exists, shown as Submitted with that version. Advisor edits and decisions are recorded in an insert-only AI log. CSV formula escaping applies only to text cells. A user can start at most 5 advisor runs in 10 minutes. A phone-number pattern is a run of 10 digits. Every forecaster action is available in current desktop Chrome, Edge, Firefox, and Safari.
B. Leave these details for a later stage.
C. Treat advisor edits as unaudited.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. A month that already has a submitted version stays submitted while its revision draft exists, shown as Submitted with that version. Advisor edits and decisions are recorded in an insert-only AI log. CSV formula escaping applies only to text cells. A user can start at most 5 advisor runs in 10 minutes. A phone-number pattern is a run of 10 digits. Every forecaster action is available in current desktop Chrome, Edge, Firefox, and Safari.

## Consolidated Summary Confirmation

- Q1, personas: A. Cover Project Manager, Management, System Admin, and the existing employee and manager who keep the productivity features.
- Q2, story breakdown: A. By feature area, with one vertical slice for each user goal, such as submitting a forecast month or exporting the org report.
- Q3, skill matcher pairing: A. Match the Project Forecaster. For each demanded person, prefer a release of the same role and the same technology (Redeploy), then a directed adjacency pair (Reskill), then any other release of that role (Unclassified), otherwise Hire. Each released person is used once. Releases from any month in the forecast window can cover demand. Skills do not change the pairing. The org-report signal uses the matcher result computed on all submitted rows, then shows the labels for the filtered demand.
- Q4, technologies: A. Use the seeded technology list from the Project Forecaster: .NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, and Agile / Scrum. The Phoenix QA group uses Manual Testing. Offer skill suggestions from that technology's baseline skills and seeded skill list.
- Q5, negative projected headcount: A. Projected headcount is the baseline plus the net of the latest submitted earlier months plus the rows of the draft being saved, for that role and technology. Also refuse the save when a later submitted month for that role and technology would go below zero.
- Q6, pilot_admin and another persona: A. Users & roles cannot assign Project Manager or Management to a pilot_admin. A pilot_admin stays System Admin, with full forecaster access.
- Q7, a month that leaves the window: A. The month stays stored and can still be viewed, but it cannot be edited. Seeding again does not move or recreate the demo submission after the window has moved.
- Q8, remaining open details: A. A month that already has a submitted version stays submitted while its revision draft exists, shown as Submitted with that version. Advisor edits and decisions are recorded in an insert-only AI log. CSV formula escaping applies only to text cells. A user can start at most 5 advisor runs in 10 minutes. A phone-number pattern is a run of 10 digits. Every forecaster action is available in current desktop Chrome, Edge, Firefox, and Safari.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
