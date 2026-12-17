# Intent Capture Questions

## Sources

- [desc] Initial description: "build a small project so I can learn how AWS AI-DLC works"
- [scope] Workflow-selected scope: `poc`.

## Q1. What business problem should this first version solve?

A. Employees struggle to find company policy, process, and documentation answers quickly
B. Meetings produce notes that are hard to turn into clear action items and follow-ups
C. Pending tasks and deadlines are scattered, so work slips without a single place to track them
D. Employees lack a daily/weekly view of what they got done and what still needs attention
E. Not yet defined
X. Other (please specify)

[Answer]: C. Pending tasks and deadlines are scattered, so work slips without a single place to track them; D. Employees lack a daily/weekly view of what they got done and what still needs attention (reminders and deadline tracking kept in scope per later change)

## Q2. Who is the primary customer for this first version?

A. Internal employees (knowledge workers) using the assistant for everyday work
B. Team leads / managers who need visibility into pending work and priorities
C. HR / operations staff who own policies and process documentation
D. A small pilot group inside one team before wider rollout
E. Not yet defined
X. Other (please specify)

[Answer]: A. Internal employees (knowledge workers) using the assistant for everyday work; B. Team leads / managers who need visibility into pending work and priorities

## Q3. What does success look like for this learning POC?

A. End-to-end AI-DLC flow completed with a small working slice of the assistant
B. Employees can ask natural-language questions against internal docs and get useful answers
C. Meeting notes can be summarised with extracted action items in one flow
D. Pending tasks, reminders, and a simple daily/weekly summary work for a pilot user
E. Not yet defined
X. Other (please specify)

[Answer]: A. End-to-end AI-DLC flow completed with a small working slice of the assistant; D. Pending tasks, reminders, and a simple daily/weekly summary work for a pilot user (meeting summarisation dropped per requested change)

## Q4. What is the trigger for this initiative?

A. Learning / evaluating AWS AI-DLC on a realistic but small internal product
B. Internal productivity pressure — too much time spent searching docs and chasing tasks
C. Opportunity to try generative AI (Bedrock) on real employee workflows
D. Leadership asked for an AI assistant proof-of-concept
E. Not yet defined
X. Other (please specify)

[Answer]: A. Learning / evaluating AWS AI-DLC on a realistic but small internal product; D. Leadership asked for an AI assistant proof-of-concept

## Q5. Who are the key stakeholders for this work?

A. You alone (builder / learner) — no other named stakeholders yet
B. You plus a product / people-ops partner who owns policies and content
C. You plus an engineering peer who will review architecture and delivery
D. A named sponsor (manager / leadership) plus future end-user pilot employees
E. Not identified
X. Other (please specify)

[Answer]: A. You alone (builder / learner) — no other named stakeholders yet

## Q6. Who decides scope and priority for this first version?

A. You decide scope and priority for this learning POC
B. You propose; a sponsor / manager approves material scope changes
C. Joint decision between you and a product / HR partner
D. Not identified
E. Not applicable
X. Other (please specify)

[Answer]: A. You decide scope and priority for this learning POC

## Q7. Are there communication or reporting needs during this POC?

A. None — informal, just for learning the workflow
B. Short progress notes after each major milestone / stage approval
C. Weekly written update to a sponsor or team
D. Demo to stakeholders when a working slice is ready
E. Not applicable
X. Other (please specify)

[Answer]: A. None — informal, just for learning the workflow

## Q8. What should this first version leave out?

A. The proactive prioritisation agent (advanced feature) — ship Q&A / tasks / summaries first
B. Reminders and deadline tracking — focus on search + meeting summary only
C. Meeting summarisation — focus on document Q&A and task tracking only
D. Production-grade auth, multi-tenant org rollout, and full AWS production hardening
E. None — try to cover the listed feature set in a thin vertical slice
X. Other (please specify)

[Answer]: A. The proactive prioritisation agent (advanced feature); C. Meeting summarisation — focus on document Q&A and task tracking only; D. Production-grade auth, multi-tenant org rollout, and full AWS production hardening

## Q9. Your answers conflict on tasks and reminders — which boundary should this first version use?

You said the problems to solve are scattered pending tasks/deadlines and missing daily/weekly views (Q1), and success includes pending tasks, reminders, and a simple daily/weekly summary (Q3). You also said to leave out reminders and deadline tracking and focus on search + meeting summary only (Q8-B).

A. Keep task tracking + daily/weekly summaries in scope; drop Q8-B (leave out only the proactive agent and production hardening)
B. Keep Q8-B: leave out reminders and deadline tracking; revise success to document search + meeting summary (not task/reminder success)
C. Keep task list and daily/weekly summaries, but leave out automated reminders / deadline alerts
D. Not yet defined
X. Other (please specify)

[Answer]: X. Other (please specify): Keep reminders and deadline tracking; drop meeting summary (supersedes prior Q9 answer)

## Consolidated Summary Confirmation

- Problem: Scattered pending tasks/deadlines and missing daily/weekly visibility (Q1)
- Customers: Internal employees and team leads / managers (Q2)
- Success: Complete the AI-DLC poc flow with a small working slice; pending tasks, reminders, and a simple daily/weekly summary for a pilot user (Q3)
- Trigger: Learn/evaluate AWS AI-DLC on a realistic small internal product; leadership also asked for an AI assistant POC (Q4)
- Stakeholders: You alone as builder/learner for now (Q5)
- Scope/priority owner: You (Q6)
- Communication: None — informal learning run (Q7)
- Out of first version: Proactive prioritisation agent; meeting summarisation; production-grade auth, multi-tenant rollout, and full AWS production hardening — reminders and deadline tracking stay in (Q8, Q9)
- Workflow plan: poc (already chosen)

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

## Assumption Confirmation

Assumptions carried into the intent statement and stakeholder map:

- Leadership asked for an AI assistant POC, while the only named stakeholder for this run is the builder/learner; leadership is treated as context for the trigger, not an active decision-maker in this POC.
- Exact pilot user identity and sample task data for the POC are not yet defined.
- No named sponsor communication channel is defined for this POC.
- Pilot employees beyond the builder have not been named yet.

A. Accept assumptions
B. Convert to follow-up questions

[Answer]: A. Accept assumptions
