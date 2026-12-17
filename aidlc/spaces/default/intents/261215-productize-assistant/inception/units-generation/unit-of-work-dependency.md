# Unit Dependency DAG

Topology only — not a recommended build order. Delivery Planning chooses the economic path.

**Upstream:** components, decisions, requirements, stories.

```yaml
units:
  - name: u1-app-shell
    kind: ui
    depends_on: []
  - name: u2-foundation
    kind: service
    depends_on: [u1-app-shell]
  - name: u3-tasks
    kind: service
    depends_on: [u1-app-shell, u2-foundation]
  - name: u4-reminders
    kind: service
    depends_on: [u2-foundation, u3-tasks]
  - name: u5-digest-worker
    kind: service
    depends_on: [u4-reminders]
  - name: u6-summaries
    kind: service
    depends_on: [u1-app-shell, u2-foundation, u3-tasks]
  - name: u7-ops
    kind: service
    depends_on: []
```

## Diagram

```mermaid
flowchart TB
  u1[u1-app-shell]
  u2[u2-foundation]
  u3[u3-tasks]
  u4[u4-reminders]
  u5[u5-digest-worker]
  u6[u6-summaries]
  u7[u7-ops]
  u2 --> u1
  u3 --> u1
  u3 --> u2
  u4 --> u2
  u4 --> u3
  u5 --> u4
  u6 --> u1
  u6 --> u2
  u6 --> u3
```

*Text fallback:* u2 and feature Units that render chrome depend on u1. u3 depends on u1 and u2. u4 depends on u2 and u3. u5 depends on u4. u6 depends on u1, u2, and u3. u7 has no edges.

## Integration points

| From | To | Mechanism | Notes |
|------|-----|-----------|-------|
| u2-foundation | u1-app-shell | Shared layout / theme | Auth and admin pages use shell |
| u3-tasks | u2-foundation | Sync AccessControl + relationships | Authorize target user; picker reportees |
| u3-tasks | u1-app-shell | UI composition | Tasks pages in shell |
| u4-reminders | u2-foundation | Sync AccessControl | Scope in-app reminders; job privilege checked in U5 |
| u4-reminders | u3-tasks | Sync task queries | Pending/overdue titles |
| u5-digest-worker | u4-reminders | Sync/library call | Trigger send + ReminderRun |
| u6-summaries | u2-foundation | Sync AccessControl | Authorize summary subject |
| u6-summaries | u3-tasks | Sync task queries | Window aggregates |
| u6-summaries | u1-app-shell | UI composition | Summary pages |

## Parallel development opportunities

Independent sets (no edge between members):

- **{u1-app-shell, u7-ops}** — may proceed without each other  
- After u1+u2+u3 exist: **{u4-reminders, u6-summaries}** — no mutual dependency  
- **u5-digest-worker** only after u4  

Multiple valid topological orderings exist; Delivery Planning picks the path.
