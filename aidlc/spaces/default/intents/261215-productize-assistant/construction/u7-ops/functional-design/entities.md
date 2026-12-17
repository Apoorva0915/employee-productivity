# Entities — u7-ops

**Unit:** U7 `u7-ops` (kind: service)  
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US7.1), `requirements.md` (NFR1, NFR5), `components.md` (OpsFoundation), `contract-summary.md` (C5).

OpsFoundation owns **no persisted domain entities**. Health and logs are operability views and conventions only; User, Task, ManagerReportee, and ReminderRun remain with feature Units.

```yaml
entities:
  - name: HealthReport
    description: >
      Non-persisted response view for GET /api/health. Conveys overall process
      readiness relative to the database and a boolean database connectivity flag.
      Not stored; produced on each probe.
    attributes:
      - name: status
        logical_type: enum
        required: true
        unique: false
        allowed_values: [ok, degraded]
        constraints: >
          ok only when database is true; degraded when database is false.
      - name: database
        logical_type: boolean
        required: true
        unique: false
        constraints: true when a connectivity probe against PostgreSQL succeeds; false otherwise.
    entity_constraints:
      - Always returned as the health JSON body for a reachable application process (HTTP 200).
    relationships: []

  - name: StructuredLogEntry
    description: >
      Non-persisted log line shape written at integration boundaries. Conventions
      for other Units; not a database table.
    attributes:
      - name: ts
        logical_type: datetime
        required: true
        unique: false
        description: UTC timestamp when the entry was written.
      - name: level
        logical_type: enum
        required: true
        unique: false
        allowed_values: [info, warn, error, debug]
      - name: message
        logical_type: string
        required: true
        unique: false
      - name: requestId
        logical_type: string
        required: false
        unique: false
        description: Correlation id when the calling context has one.
      - name: error
        logical_type: string
        required: false
        unique: false
        description: Error message (and optional stack) on failure paths.
    entity_constraints:
      - Emitted as one JSON object per line to the process log stream.
    relationships: []
```

## Summary

| Entity | Persisted? | Role |
|--------|------------|------|
| HealthReport | No | C5 health JSON (`status`, `database`) |
| StructuredLogEntry | No | JSON log convention for boundary failures |

No foreign keys or aggregate roots. PostgreSQL is probed for connectivity only; this Unit does not own schema.
