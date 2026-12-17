# Unit ↔ Story Map

**Upstream:** stories, mockups (S1–S5), components.

Reached through: feature Units named below own the screen/API for each story (shell chrome via U1 where applicable).

| Story | Unit ID | Directory | Notes / within-unit order |
|-------|---------|-----------|---------------------------|
| US1.1 | U1; U2 | u1-app-shell; u2-foundation | Shell + register/session |
| US1.2 | U1; U2 | u1-app-shell; u2-foundation | Shell + login/lockout |
| US1.3 | U1; U2 | u1-app-shell; u2-foundation | Shell + SSO link |
| US2.1 | U1; U3 | u1-app-shell; u3-tasks | Shell + create/list |
| US2.2 | U1; U3 | u1-app-shell; u3-tasks | Shell + edit/complete/delete |
| US3.1 | U3; U4 | u3-tasks; u4-reminders | Banner on tasks UI; reminder projection |
| US3.2 | U4; U5 | u4-reminders; u5-digest-worker | Send/ReminderRun + secured 09:00 job |
| US4.1 | U1; U6 | u1-app-shell; u6-summaries | Shell + daily/weekly + Bedrock fallback |
| US5.1 | U2; U3 | u2-foundation; u3-tasks | AccessControl + reportee task views |
| US5.2 | U2; U3 | u2-foundation; u3-tasks | Peer 403 + no arbitrary picker |
| US6.1 | U1; U2 | u1-app-shell; u2-foundation | Shell + pilot admin assign |
| US7.1 | U7; U2 | u7-ops; u2-foundation | Health/logs; SESSION_SECRET fail-closed |

## Mockup screen coverage

| Screen | Owning Unit(s) |
|--------|----------------|
| S1 Login/Register/SSO | U2 (+ U1 shell) |
| S2 Tasks employee | U3 (+ U1; reminder banner data U4) |
| S3 Tasks manager | U3 (+ U2 AccessControl/relationships) |
| S4 Summaries | U6 (+ U1) |
| S5 Pilot admin | U2 (+ U1) |
| Global chrome / theme | U1 |

## Coverage check

- Every US1.1–US7.1 assigned  
- Every Unit U1–U7 appears on at least one row or screen map (U1 via mockup chrome / depends_on of feature Units)
