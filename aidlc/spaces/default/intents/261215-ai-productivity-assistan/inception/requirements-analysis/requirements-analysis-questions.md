# Requirements Analysis Questions

## Sources

- [desc] Initial description: "build a small project so I can learn how AWS AI-DLC works"
- [scope] Workflow-selected scope: `poc`.
- Intent statement: `aidlc/spaces/default/intents/261215-ai-productivity-assistan/ideation/intent-capture/intent-statement.md`

## Q1. How should a pilot user create and manage pending tasks in this first version?

A. Manual create / edit / complete / delete in the app UI
B. Import from a simple list (CSV or pasted text) plus manual edits
C. Create from chat / natural-language commands only
D. Manual UI plus natural-language create
E. Not yet defined
X. Other (please specify)

[Answer]: A. Manual create / edit / complete / delete in the app UI

## Q2. How should reminders about pending activities work in this POC?

A. In-app notifications only when the user opens the app
B. Email reminders on a simple schedule (e.g. daily digest)
C. Both in-app and a simple email/digest reminder
D. Due-date banners in the task list only (no push-style reminders)
E. Not yet defined
X. Other (please specify)

[Answer]: C. Both in-app and a simple email/digest reminder

## Q3. What should the daily/weekly work summary include?

A. Completed tasks and still-pending tasks for the period
B. Completed / pending tasks plus overdue count
C. Completed / pending / overdue plus a short AI-written narrative summary
D. Counts only (no narrative)
E. Not yet defined
X. Other (please specify)

[Answer]: C. Completed / pending / overdue plus a short AI-written narrative summary

## Q4. Team-lead / manager visibility (from Intent Capture) — what belongs in this first version?

A. Deferred — employee/pilot self-serve only; no lead dashboard in this POC
B. Thin read-only view of a pilot user's pending tasks and summaries
C. Same features as the employee, with a toggle to view another user's tasks
D. Not yet defined
X. Other (please specify)

[Answer]: C. Same features as the employee, with a toggle to view another user's tasks

## Q5. How should the pilot user sign in for this learning POC?

A. No real auth — local single-user / demo mode
B. Simple email + password (local account)
C. Magic link / passwordless email
D. OAuth (e.g. Google / Microsoft) for one identity provider
E. Not yet defined
X. Other (please specify)

[Answer]: B. Simple email + password (local account)

## Q6. Which tech stack should this POC use?

A. Next.js, Node.js, PostgreSQL, pgvector, LangGraph, AWS Bedrock (as earlier described)
B. Next.js + Node.js + PostgreSQL only (skip Bedrock / LangGraph for this slice)
C. Next.js + in-memory / SQLite for speed of learning (no cloud AI yet)
D. Not yet defined — recommend a minimal stack for learning AI-DLC
E. Keep app stack flexible; decide in Code Generation
X. Other (please specify)

[Answer]: A. Next.js, Node.js, PostgreSQL, pgvector, LangGraph, AWS Bedrock (as earlier described)

## Q7. What is the minimum non-functional bar for this POC?

A. Runs locally for one pilot user; best-effort reliability; no SLO
B. Local or single-env deploy; basic error logging; no formal performance target
C. Single-env deploy with simple health check and structured logs
D. Not yet defined
X. Other (please specify)

[Answer]: C. Single-env deploy with simple health check and structured logs

## Q8. Where should task and reminder data live for the POC?

A. PostgreSQL (as in the earlier tech list)
B. SQLite / local file DB for simplicity
C. In-memory only (reset on restart) for fastest learning loop
D. Not yet defined
X. Other (please specify)

[Answer]: A. PostgreSQL (as in the earlier tech list)

## Consolidated Summary Confirmation

- Tasks: Manual create / edit / complete / delete in the app UI (Q1)
- Reminders: Both in-app notifications and a simple email/digest reminder (Q2)
- Summaries: Completed / pending / overdue plus a short AI-written narrative (Q3)
- Lead visibility: Same features as the employee, with a toggle to view another user's tasks (Q4)
- Auth: Simple email + password local accounts (Q5)
- Stack: Next.js, Node.js, PostgreSQL, pgvector, LangGraph, AWS Bedrock (Q6)
- NFRs: Single-env deploy with health check and structured logs (Q7)
- Data: PostgreSQL (Q8)
- Out of scope (from Intent): Proactive prioritisation agent; meeting summarisation; production-grade multi-tenant hardening

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
