# Business Rules — u7-ops

**Unit:** U7 `u7-ops`  
**Upstream:** US7.1 (AC7.1.1–AC7.1.2), NFR1, NFR5; AC7.1.3 owned by U2.

```yaml
rules:
  - id: BR7.1
    statement: Health endpoint returns JSON with overall status and database connectivity flag.
    category: policy
    applies_to: HealthReport / GET /api/health
    trigger: Operator or load balancer calls GET /api/health while the app process is reachable.
    logic: >
      IF the application handles the request THEN respond with a JSON object that includes
      status (ok or degraded) AND database (boolean). Do not omit either field.
    violation_behaviour: Incomplete or non-JSON health responses fail acceptance (AC7.1.1 / C5).
    source: NFR1 / AC7.1.1

  - id: BR7.2
    statement: Database connectivity drives overall health status.
    category: calculation
    applies_to: HealthReport.status
    trigger: Health probe runs its database connectivity check.
    logic: >
      IF the database connectivity probe succeeds THEN set database = true AND status = ok.
      IF the probe fails or times out THEN set database = false AND status = degraded.
      The HTTP status for a handled probe remains success (process is up); degradation is
      expressed in the JSON body, not by refusing the request.
    violation_behaviour: Reporting ok with database false (or degraded with database true) is incorrect.
    source: NFR1 / AC7.1.1 / C5

  - id: BR7.3
    statement: Health probe does not require an end-user session.
    category: authorization
    applies_to: GET /api/health
    trigger: Unauthenticated caller probes health.
    logic: >
      IF the caller has no session cookie or bearer THEN still allow the health probe.
      Session fail-closed and auth APIs are out of this Unit (U2).
    violation_behaviour: Requiring login for health blocks load-balancer and operator checks.
    source: NFR1 / C5

  - id: BR7.4
    statement: Integration-boundary failures write structured JSON logs with level and error message.
    category: policy
    applies_to: StructuredLogEntry / logging helper
    trigger: A request or job fails at an integration boundary (DB, external API, mail, etc.).
    logic: >
      IF a failure is logged THEN write one JSON object with at least level and message
      (error detail in message or an error field). IF a request id is available in context
      THEN include it on the entry.
    violation_behaviour: Plain unstructured console text without level/message fails AC7.1.2.
    source: NFR1 / AC7.1.2

  - id: BR7.5
    statement: Logging helper is a shared convention; callers supply context, helper formats JSON.
    category: constraint
    applies_to: StructuredLogEntry conventions used by other Units
    trigger: Feature Units log at their integration boundaries.
    logic: >
      IF another Unit logs through the OpsFoundation helper THEN the output MUST be JSON
      with level and message. Feature Units own when to log; OpsFoundation owns the shape.
    violation_behaviour: Divergent ad-hoc formats break pilot operability (NFR1).
    source: NFR1 / AC7.1.2
```

## Rules summary

| ID | Category | Statement | Source |
|----|----------|-----------|--------|
| BR7.1 | policy | Health JSON includes status + database | AC7.1.1 |
| BR7.2 | calculation | Probe result maps to ok/degraded | AC7.1.1 / C5 |
| BR7.3 | authorization | Health is unauthenticated | C5 / NFR1 |
| BR7.4 | policy | Boundary failures → structured JSON logs | AC7.1.2 |
| BR7.5 | constraint | Shared helper owns log shape | NFR1 |

**Hand-off:** AC7.1.3 (SESSION_SECRET fail-closed) → `u2-foundation` (not rules here).
