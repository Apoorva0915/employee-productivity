# Reliability Design — u7-ops

**Upstream:** `reliability-requirements.md` (NFR1.5–NFR1.8, NFR5.3), C5, functional-spec WF1–WF2.

## Patterns

| Pattern | Application |
|---------|-------------|
| Graceful degradation | DB failure → HTTP **200** + `status: degraded`, `database: false` (NFR1.6, C5). |
| Fail soft on probe | try/catch (and timeout) around probe; never throw unhandled from health handler (NFR1.5/NFR1.6). |
| Process vs dependency | Process-down = TCP fail at LB; DB-down = degraded JSON (NFR1.7). |
| Logging isolation | Logger should not rethrow; original request errors still propagate to the caller Unit (NFR1.8). |
| Pilot SLO | No multi-AZ SLA; health + logs are the operability bar (NFR5.3). |

## Sequence (DB down)

1. Request enters health handler.
2. Probe times out or throws.
3. Catch → map to degraded body.
4. Optional `log("warn"|"error", ...)` without secrets.
5. Return HTTP 200 JSON.

## Non-goals

Circuit breakers to remote regions, automatic failover DB, multi-instance health quorum — deferred past NFR5 pilot.
