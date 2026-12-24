# Rough Mockups: User Flows

## Upstream Context

These flows follow `intent-statement.md`, `scope-document.md`, and `intent-backlog.md`, and they match the screens in `wireframes.md`. The flows use the existing login. Projects and baselines are provided in advance. [Q1] [Q2]

## Sign-in and landing

```text
[Open sign in] -> [Enter email and password, or use SSO]
        |
        +-- invalid --> [Show "Invalid email or password"] -> [Try again]
        |
        +-- success --> persona?
              |
              +-- Project Manager --> [Projects]
              +-- Management      --> [Org report]
              +-- System Admin    --> [Users & roles]
              +-- Existing employee or manager without a forecaster persona
                                  --> [Tasks]
```

Text fallback: after a successful sign-in, a Project Manager lands on Projects, Management lands on the Org report, and the System Admin lands on Users & roles. Existing employees and managers without a forecaster persona land on Tasks.

## Project Manager: forecast a month

```text
[Projects: owned projects]
      |
      v
[Open project] -> [Project baseline: headcount by role,
                   baseline by technology and skills,
                   forecast status by month]
      |
      v
[Open a forecast month]
      |
      +-- month already submitted --> [Locked rows] -> [Revise: creates new version]
      |                                                      |
      v                                                      v
[Draft month] <---------------------------------------------+
      |
      +-- [Add people] -> [Fill role, technology, skills, change,
      |                    probability, reason]
      |       |
      |       +-- missing field --> [Show message beside field]
      |       +-- valid ---------> [Rows added to draft]
      |
      +-- [Edit row] or [Remove row]
      +-- [Write month note] -> [Save draft]
      |       +-- personal data or over 280 characters --> [Message beside note]
      |
      v
[Submit month, including a month with no change]
      |
      v
[Submitted: rows locked, visible in org report, recorded in audit log]
```

Text fallback: the Project Manager opens an owned project, views its baseline, and opens a month. They add, edit, or remove rows, write a note, save the draft, and submit the month. A submitted month is locked. Revising it creates a new draft version, and the earlier submitted version remains visible in the org report until the revision is submitted.

## Management: submission status and org report

```text
[Org report]
   |
   +-- menu --> [Submission tracker] -> [See status of each project by month]
   |                                         |
   |                                         v
   |                                   [View] -> [Project forecast, read-only]
   |
   +-- [Choose Monthly or 3-month consolidated]
   +-- [Filter by month, role, technology, project]
   |
   v
[See additions, deletions, net, hire vs reskill signal,
 totals by role and technology, submitted lines]
   |
   v
[Export CSV with the selected filters]
```

Text fallback: Management checks which projects have submitted each month, reviews the org report with filters, and exports the filtered report as CSV. Management can view projects and forecasts but cannot edit them.

## Management: skill matcher and AI advisor

```text
[Reskill vs hire advisor]
      |
      v
[Matcher output: each demand paired with released people,
 labelled Redeploy, Reskill, Hire, or Unclassified]
      |
      v
[Draft recommendation]
      |
      +-- draft unavailable --> [Message and try again; matcher stays visible]
      |
      v
[AI-generated draft, review before use]
      |
      +-- [Edit draft] -> [Change text] -> [Accept with edits]
      +-- [Accept] ---------------------> [Recommendation accepted]
      +-- [Reject] ---------------------> [Draft discarded and not used]
```

Text fallback: Management reviews the matcher output and asks the advisor for a draft. Management can edit, accept, or reject the draft. The draft is not used until it is accepted. Each draft and decision is recorded in the AI prompt and output log.

## System Admin: personas and audit

```text
[Users & roles]
      |
      v
[Choose a persona for a user]
      |
      +-- Project Manager owns projects --> [Refused: reassign projects first]
      +-- allowed -----------------------> [Persona updated, change recorded]

[Audit & AI log]
      |
      +-- [Audit trail] -> [Filter by project and date] -> [View changes]
      +-- [AI prompt & output log] -> [View prompts, outputs, decisions]
```

Text fallback: the System Admin changes user personas, and each change is written to the audit log. The System Admin views the audit trail and the AI prompt and output log. Neither log can be edited.

## Access denied

```text
[User opens a page their persona cannot open, including by typing the URL]
      |
      v
[Access denied: explains which persona cannot open the page]
      |
      v
[Go to my home page] -> [Landing page for the persona]
```

Text fallback: a user who opens a page outside their persona sees the access denied page and can return to their landing page. A Project Manager who opens another Project Manager's project also sees this page.

## Existing productivity features

```text
[Any signed-in user] -> menu -> [Tasks] / [Daily summary] / [Weekly summary]
[pilot_admin] -> menu -> [Admin]
```

Text fallback: the existing productivity screens remain reachable from the menu for the users who can open them today.

## Assumptions & Open Questions

None.
