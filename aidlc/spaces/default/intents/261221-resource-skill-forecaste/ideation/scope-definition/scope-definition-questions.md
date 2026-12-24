# Scope Definition Questions

## Q1. [Product] What is the minimum viable scope that delivers value?

The approved intent includes login and persona menus, projects and baseline headcount, monthly forecast rows, notes, submit and revise, the submission tracker, the org report and CSV, the AI advisor and skill matcher, user persona management, and the audit log.

A. All of the forecaster features listed in the approved intent, together with the existing productivity features remaining available.
B. Project Manager forecasting, the submission tracker, and the org-wide report and CSV, without the AI advisor, skill matcher, user persona management, and audit log.
C. Project Manager forecasting only.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. All of the forecaster features listed in the approved intent, together with the existing productivity features remaining available.

## Q2. [Product] What capabilities are must-have, and which are nice-to-have?

A. Every forecaster feature listed in the approved intent is must-have, including the AI advisor and skill matcher.
B. Forecasting, the tracker, the report, persona management, and the audit log are must-have; the AI advisor and skill matcher are nice-to-have.
C. Only Project Manager forecasting is must-have.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Every forecaster feature listed in the approved intent is must-have, including the AI advisor and skill matcher.

## Q3. [Product] What are the dependencies between capabilities?

A. Login and persona menus come first; projects and baseline headcount come before monthly forecasts; submitted forecasts feed the submission tracker and org report; the advisor and skill matcher use submitted forecast data; persona changes and forecast changes are recorded in the audit log.
B. The capabilities can be built independently.
C. The AI advisor must be built before forecasting.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Login and persona menus come first; projects and baseline headcount come before monthly forecasts; submitted forecasts feed the submission tracker and org report; the advisor and skill matcher use submitted forecast data; persona changes and forecast changes are recorded in the audit log.

## Q4. [Delivery] What is the sequencing preference?

A. Dependency-first: build capabilities in the order required by their dependencies.
B. Value-first: deliver Project Manager forecasting and the Management report before administration and the advisor.
C. Risk-first: start with the AI advisor and skill matcher.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Dependency-first: build capabilities in the order required by their dependencies.

## Q5. [Delivery] Are there hard deadlines tied to specific capabilities?

A. None.
B. Delivery is manual and local, and no capability has a fixed deadline.
C. The AI advisor has a later deadline than the other capabilities.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: B. Delivery is manual and local, and no capability has a fixed deadline.

## Q6. [Product] What user outcome counts as success for the AI advisor and the skill matcher?

The intent review noted that the success criteria do not say what either feature must let a user do. In the Project Forecaster folder, the skill matcher pairs released people with demand and labels each pair Redeploy, Reskill, Hire, or Unclassified, and Management can edit, accept, or reject the advisor draft.

A. The skill matcher pairs released people with demand by role, technology, and skills and labels each pair Redeploy, Reskill, Hire, or Unclassified; the AI advisor drafts a reskill-versus-hire recommendation that Management can edit, accept, or reject, and the draft is not used until it is accepted.
B. The skill matcher only suggests adjacent skills, and the advisor only displays a recommendation.
C. Success for these two features is not yet defined.
D. Not applicable.
E. Exclude both features.
X. Other (please specify)

[Answer]: A. The skill matcher pairs released people with demand by role, technology, and skills and labels each pair Redeploy, Reskill, Hire, or Unclassified; the AI advisor drafts a reskill-versus-hire recommendation that Management can edit, accept, or reject, and the draft is not used until it is accepted.

## Q7. [Product] How do the forecaster personas relate to existing users and login?

The intent review noted that it is unclear whether the forecaster personas and login apply to existing employees and managers. Feasibility confirmed use of the existing login and session, with Project Manager and Management personas added alongside the existing roles.

A. Existing users keep their employee, manager, and pilot_admin roles and sign in with the existing login; Project Manager and Management are added as personas; the existing pilot_admin acts as the forecaster System Admin.
B. Existing users keep their current roles, and separate forecaster accounts are created for Project Manager, Management, and System Admin.
C. Existing employee and manager roles are replaced by the forecaster personas.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Existing users keep their employee, manager, and pilot_admin roles and sign in with the existing login; Project Manager and Management are added as personas; the existing pilot_admin acts as the forecaster System Admin.

## Q8. [Product] Should Project Managers be able to create projects?

The approved success criteria say Project Managers can create projects with baseline headcount. The Project Forecaster folder lists existing projects and their baselines, and its project API has no endpoint for creating a project.

A. Include project creation with baseline headcount, as the approved success criteria state.
B. Match the Project Forecaster folder: projects and their baselines are provided in advance, and users view them without creating projects.
C. Only System Admins can create projects.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: B. Match the Project Forecaster folder: projects and their baselines are provided in advance, and users view them without creating projects.

## Consolidated Summary Confirmation

- Q1: All of the forecaster features listed in the approved intent, together with the existing productivity features remaining available.
- Q2: Every forecaster feature listed in the approved intent is must-have, including the AI advisor and skill matcher.
- Q3: Login and persona menus come first; projects and baseline headcount come before monthly forecasts; submitted forecasts feed the submission tracker and org report; the advisor and skill matcher use submitted forecast data; persona changes and forecast changes are recorded in the audit log.
- Q4: Dependency-first: build capabilities in the order required by their dependencies.
- Q5: Delivery is manual and local, and no capability has a fixed deadline.
- Q6: The skill matcher pairs released people with demand by role, technology, and skills and labels each pair Redeploy, Reskill, Hire, or Unclassified; the AI advisor drafts a reskill-versus-hire recommendation that Management can edit, accept, or reject, and the draft is not used until it is accepted.
- Q7: Existing users keep their employee, manager, and pilot_admin roles and sign in with the existing login; Project Manager and Management are added as personas; the existing pilot_admin acts as the forecaster System Admin.
- Q8: Match the Project Forecaster folder: projects and their baselines are provided in advance, and users view them without creating projects. This differs from the approved intent success criterion that says Project Managers can create projects with baseline headcount.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

