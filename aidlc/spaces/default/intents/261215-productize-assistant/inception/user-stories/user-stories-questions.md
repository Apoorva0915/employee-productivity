# User Stories Planning Questions

## Plan (proposed)

- **Personas:** Employee (IC), Manager/Lead, Ops/Pilot admin (seed relationships / env)
- **Format:** As a… I want… so that… with Given/When/Then AC (INVEST)
- **Breakdown:** By capability area aligned to FR1–FR5 / NFR1–NFR5
- **Prioritization:** MoSCoW — Must = auth, RBAC, task edit, scheduled digest, core summaries/ops; Should = polish empty states; Won’t = meeting summarisation, proactive agent (requirements out of scope)
- **Pilot defaults** (requirements review accepted as risk — bake into AC unless you change them):
  - Password minimum length **8**; **5** failed logins / **15** minutes lockout per account
  - Digest **daily 09:00 UTC** for users with pending tasks
  - Bedrock fail → counts still shown; narrative omitted or fixed error banner
  - Same email on SSO and local → **link** to one user identity

## Q1 — Personas for this release?

A. Employee + Manager/Lead only (admin seeding is out-of-band / seed script)
B. Employee + Manager/Lead + explicit Pilot Admin persona (UI or documented admin path to assign reportees)
X. Other (please specify)

[Answer]: A,B (Employee + Manager/Lead + Pilot Admin; seeding may still be used)

## Q2 — Story granularity?

A. **Standard** — one story per vertical slice (e.g. “edit task”, “SSO sign-in”, “manager views reportee tasks”)
B. **Fine** — split CRUD/auth paths into more stories (more stories, smaller slices)
C. **Coarse** — few epics with many AC each
X. Other (please specify)

[Answer]: A

## Q3 — Confirm pilot defaults in story AC?

A. Accept the four pilot defaults listed above
B. Accept all except digests — use **09:00 local timezone of the server** instead of UTC
C. Accept all except SSO linking — **forbid** creating local account when SSO email already exists (no link)
X. Other (please specify)

[Answer]: A
