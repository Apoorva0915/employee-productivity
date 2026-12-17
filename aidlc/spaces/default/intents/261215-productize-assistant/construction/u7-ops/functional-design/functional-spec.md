# Functional Spec — u7-ops

**Unit:** U7 `u7-ops` (kind: service)  
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md`, `requirements.md`, `components.md` (OpsFoundation), `contract-summary.md` (C5).  
**Stories:** US7.1 — Health and structured logs (AC7.1.1–AC7.1.2 in this Unit; AC7.1.3 → u2-foundation).

## Scope

Deliver OpsFoundation for pilot operability:

- `GET /api/health` returning JSON `{ status, database }` per C5
- Structured JSON logging helper conventions for integration-boundary failures
- Unauthenticated health probe suitable for operators / load balancers

Does **not** own: SESSION_SECRET fail-closed (U2), feature CRUD, digests, summaries, auth screens, or persisted domain entities.

## Derived entity view

Derived from `entities.md` (source of truth there). No persisted tables.

```mermaid
flowchart LR
  Operator["Operator / LB"] -->|GET /api/health| Health["HealthReport"]
  Health -->|probes| PG["PostgreSQL"]
  FeatureUnits["Feature Units"] -->|log helper| Log["StructuredLogEntry"]
  Log --> Stream["Process log stream"]
```

*Text fallback:* Operators call health; HealthReport probes PostgreSQL. Feature Units write StructuredLogEntry lines via the shared helper to the process log stream.

## Derived rules summary

| ID | Statement | Applies |
|----|-----------|---------|
| BR7.1 | Health JSON includes status + database | GET /api/health |
| BR7.2 | Probe success → ok/true; failure → degraded/false | HealthReport |
| BR7.3 | No session required for health | GET /api/health |
| BR7.4 | Boundary failures log JSON with level + message (+ request id when available) | Logging |
| BR7.5 | Shared helper owns log shape; callers decide when | Cross-unit convention |

## Workflows

### WF1 — Health probe (happy path)

Stories: US7.1 / AC7.1.1

1. Application process is running and reachable.
2. Operator or load balancer issues `GET /api/health` with no session.
3. OpsFoundation runs a lightweight database connectivity probe.
4. Probe succeeds.
5. Response body: `{ "status": "ok", "database": true }` with HTTP success (process up).
6. No authentication challenge; no side effects on domain data.

### WF2 — Health probe (database unavailable)

Stories: US7.1 / AC7.1.1 · Rules: BR7.2

1. Application process is running; PostgreSQL is down, unreachable, or probe fails.
2. Caller issues `GET /api/health`.
3. Connectivity probe fails (caught; does not crash the handler).
4. Response body: `{ "status": "degraded", "database": false }` with HTTP success so the process itself is distinguishable from a total outage (TCP/LB failure when the process is down).
5. Optional: structured warn/error log for the failed probe (does not replace the JSON response).

### WF3 — Structured log on integration failure

Stories: US7.1 / AC7.1.2 · Rules: BR7.4, BR7.5

1. A feature path (auth, mail, Bedrock, DB write, etc.) fails at an integration boundary.
2. That Unit calls the OpsFoundation logging helper with level, message, and optional meta (including request id / error detail).
3. Helper emits one JSON line containing at least `level` and `message` (plus `ts`; request id when provided).
4. Operators can filter pilot logs by level and correlate by request id when present.

### WF4 — SESSION_SECRET missing (out of Unit)

Stories: US7.1 / AC7.1.3 — **owned by u2-foundation**

1. Auth configuration is missing `SESSION_SECRET`.
2. U2 fails closed (no insecure default). U7 does not implement this path.

## State transitions

### HealthReport status

```mermaid
stateDiagram-v2
  [*] --> Probing: GET /api/health
  Probing --> ok: database probe succeeds
  Probing --> degraded: database probe fails
  ok --> [*]
  degraded --> [*]
```

*Text fallback:* Each request starts in Probing; success yields `ok`, failure yields `degraded`. Status is per-request, not a durable stored state.

### StructuredLogEntry

No lifecycle states — fire-and-forget write to the log stream. Levels used: info, warn, error, debug.

## Assumptions

- Single-environment pilot (NFR5): stdout/stderr JSON lines are sufficient; no mandatory log shipper in this Unit.
- Liveness of the process when the app is down is observed by the platform (connection refused), not by an in-app 503 from this handler (aligned with C5 `200` + `ok`/`degraded`).
- Health does not expose secrets, connection strings, or stack traces in the JSON body.

## Out of scope

- Meeting summarisation / proactive agent (requirements Won’t)
- CI/CD and staging-on-merge (NFR5)
- SESSION_SECRET fail-closed (U2)
- Authenticated “ops dashboard” UI (health is API-only this release)
