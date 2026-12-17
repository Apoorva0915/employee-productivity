# Delivery Planning Questions

Plan **Bolts** (one build pass over a piece of the work that ends in something that runs) through the Unit DAG from Units Generation. Team practices: no walking-skeleton ceremony; solo AI Construction (`aidlc-developer-agent`); merge via PR to `main`; manual/local deploy.

Units (DAG): u1-app-shell → u2-foundation → u3-tasks → {u4-reminders → u5-digest-worker; u6-summaries}; u7-ops independent.

## Q1. [Delivery] What should we build first?

A. **Risk-first** — Foundation auth/RBAC (and SSO) early so later Units do not build on soft security
B. **Value-first** — Tasks + UI shell early so employees get usable task edit ASAP, then auth hardening
C. **Foundation spine then features** — App shell + foundation, then tasks, then reminders/summaries/ops (mostly topological)
D. **Mix** — risk-first for foundation/SSO; value-first for tasks vs summaries after that (say how in Other if needed)
X. Other (please specify)

[Answer]: D

## Q2. [Delivery] Use a formal scoring model (WSJF-style)?

WSJF = (business value + time criticality + risk reduction) ÷ job size; higher ships earlier.

A. **No formal scores** — order by the heuristic in Q1 and the DAG; keep rationale qualitative
B. **Light WSJF** — score Bolts coarsely (H/M/L factors) to justify order in the rationale
C. **Full numeric WSJF** — assign numbers and rank all Bolts
X. Other (please specify)

[Answer]: B

## Q3. [Delivery] How big should one Bolt be?

A. **One Unit per Bolt** — seven Bolts matching U1–U7 (clearest DoD; more gates)
B. **Bundle related Units** — e.g. shell+foundation; tasks; reminders+digest worker; summaries; ops (fewer Bolts)
C. **Thin cross-cutting slices** — Bolts cut across Units by story theme (auth stories, then task stories, …)
X. Other (please specify)

[Answer]: B

## Q4. [Delivery] Parallel Construction?

A. **Serial Bolts** — one Bolt at a time (fits solo AI session)
B. **Parallel where DAG allows** — e.g. ops alongside shell; later reminders ∥ summaries after tasks
X. Other (please specify)

[Answer]: B

## Q5. [Delivery] External dependencies that could hold us up? (select all that apply)

A. **SSO IdP credentials / app registration** (Cognito or OIDC) — blocks foundation SSO stories
B. **Real email/SMTP (or SES) for digests** — blocks digest worker acceptance
C. **AWS Bedrock access/region quotas** — blocks summary narrative (fallback still ships)
D. **None / all mockable for this release** — proceed with stubs where needed
X. Other (please specify)

[Answer]: A, B, C

## Q6. [Delivery] Biggest worry to tackle early?

A. **Auth + RBAC correctness** (lockout, SSO link, manager 403s)
B. **Digest job security / blast radius**
C. **Brownfield regression** (existing Vitest suite + task flows break)
D. **SSO IdP integration lag**
X. Other (please specify)

[Answer]: A
