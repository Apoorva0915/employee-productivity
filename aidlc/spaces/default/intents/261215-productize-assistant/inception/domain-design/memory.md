<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- 2026-12-15 — Q1-B product blocks map POC Auth→IdentityAuth, Task Repo→TaskManagement, Reminder→ReminderDigest, Summary→WorkSummary; new AccessControl + OrgHierarchy + OpsFoundation + WebApp -->

## Deviations
<!-- none -->

## Tradeoffs
<!-- 2026-12-15 — AccessControl as separate policy vs in-service checks: chose single policy owner at cost of explicit authorize calls -->
<!-- 2026-12-15 — ReminderDigest owns batch job vs separate scheduler: chose cohesion over split -->

## Open questions
<!-- 2026-12-15 — Exact OIDC IdP (Cognito Hosted UI vs enterprise OIDC) deferred to NFR/design; IdentityAuth lists IdP as external_dependency -->

