# Team Allocation

A **mob** here is the planned builder for each Bolt. Ideation team-formation was not run (classic scope), so every Bolt is planned for the **aidlc-developer-agent** (AI) with the person approving gates.

| Bolt | Units | Planned builder | Notes |
|------|-------|-----------------|-------|
| B1 Security spine | u1-app-shell, u2-foundation | aidlc-developer-agent | Person reviews auth/RBAC demos |
| B2 Tasks | u3-tasks | aidlc-developer-agent | |
| B3 Reminders & digests | u4-reminders, u5-digest-worker | aidlc-developer-agent | Needs SMTP creds for live digest proof |
| B4 Summaries | u6-summaries | aidlc-developer-agent | Needs Bedrock for narrative proof |
| B5 Ops foundation | u7-ops | aidlc-developer-agent | Can run in parallel with B1 |

**Parallelism [Q4 B]:** B5 may start with B1; after B2, B3 and B4 may proceed without depending on each other. Solo session still usually runs serially unless Construction execution is set to swarm later.
