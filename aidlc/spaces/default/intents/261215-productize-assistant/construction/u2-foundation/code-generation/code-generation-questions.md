# Code Generation Plan Approval

AI-DLC writes this file when it asks you to approve the plan. To answer here
instead of in chat, write your answer after `[Answer]:` and tell me in chat when you are done.

## Plan Approval

Approve the code plan for u2-foundation?

- Unit: u2-foundation
- Files touched (est.): ~20–30 under `src/`, `prisma/`, `.env.example`
- Schema: User columns (role, ssoSubject, failedLoginCount, windowStartedAt, lockedUntil); new ManagerReportee model
- Tests: session fail-closed, register/login/lockout, authorize matrix, org admin + reportees, SSO happy/fail (mocked IdP)

Full plan: aidlc/spaces/default/intents/261215-productize-assistant/construction/u2-foundation/code-generation/code-generation-plan.md
Test instructions: aidlc/spaces/default/intents/261215-productize-assistant/construction/u2-foundation/code-generation/unit-test-instructions.md

[Approval Fingerprint]: sha256:v3:a8ad09a87e548e94b95bcbe51bf505c1636dbc645fe7854605fa9164acc7d02a
[Planned Source]: 05241fa7760a0b90ec953201834762daffe90015f102e84a30eaf4fd8351c1cb

- A. Approve Plan
- B. Request Changes
- C. I'll edit the files

[Answer]: A. Approve Plan
