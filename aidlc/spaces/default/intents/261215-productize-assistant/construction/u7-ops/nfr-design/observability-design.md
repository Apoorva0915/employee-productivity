# Observability Design — u7-ops

**Upstream:** `observability-requirements.md` (NFR1.9–NFR1.12, NFR5.4), BR7.4–BR7.5, AC7.1.2.

## Logging design

| Concern | Design |
|---------|--------|
| Format | One JSON object per line: `ts`, `level`, `message`, plus optional meta (`requestId`, `error`). |
| API | Shared `log(level, message, meta?)` helper owned by OpsFoundation (`src/lib/logger` or equivalent). |
| Levels | `info` / `warn` / `error` / `debug`; boundary failures → `error` (or `warn` if fully handled) (NFR1.12). |
| Correlation | When request id exists (header or async context), pass as `requestId` in meta (NFR1.9). |
| Adoption | Feature Units call the helper at integration boundaries; U7 documents convention (NFR1.10). |

## Health as SLI

Operators poll `GET /api/health` (NFR1.11). No mandatory metrics backend this release (NFR5.4).

## Tracing / metrics

OpenTelemetry and CloudWatch dashboards are **out of scope** for this Unit/release; stdout + health suffice for pilot.
