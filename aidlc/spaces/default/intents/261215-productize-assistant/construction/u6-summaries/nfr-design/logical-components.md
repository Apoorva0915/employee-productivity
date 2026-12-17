# Logical Components — u6-summaries

**Upstream:** functional-spec, NFR designs, C4, C7, C8.

## Component inventory

| Logical component | Responsibility | Failure domain | Blast radius | Shared resources |
|-------------------|----------------|----------------|--------------|------------------|
| SummaryRoutes | C4 HTTP: daily/weekly GET | Summary handlers | S4 API UX | Session, AuthorizePort, C8 |
| SummaryAuthorizeGate | Call U2 `authorize` before C8 | Authz deny | Cross-user summary reads | AuthorizePort |
| SummaryAggregator | Window counts (+ optional lists) from C8 | Pure aggregation | Counts correctness | C8, date windows |
| NarrativePort | Bedrock/LangGraph call; injectable mock | External AI | Narrative only | Env AWS/Bedrock |
| SummaryValidation | Zod for `subjectUserId` | 422 boundary | Invalid query | — |
| SummariesUI | S4 daily/weekly pages under AppShell | UI composition | Summary screens | U1 AppShell, C4 |

## Isolation strategy

- **U6 ↔ U2:** Session + `authorize`; never reimplement org graph.
- **U6 ↔ U3:** Import C8 only; no Task Prisma.
- **U6 ↔ U1:** Pages compose into AppShell; U6 owns summary behaviour.
- **U6 ↔ U7:** Log via StructuredLogger; no health ownership.
- **Failure:** Authorize deny stops before C8; Bedrock fail does not drop counts (AC4.1.3).

## Mapping to infrastructure (later)

| Logical | Physical (this release) |
|---------|-------------------------|
| SummaryRoutes | Next.js Route Handlers under `src/app/api/summaries` |
| SummaryAggregator / NarrativePort | `src/lib/summaries/service.ts` (+ bedrock helper) |
| SummariesUI | App Router `/summaries/daily`, `/summaries/weekly` |
| Deploy | Same Next.js process + Compose Postgres (NFR5.5) |

```mermaid
flowchart LR
  Browser --> SummariesUI
  Browser --> SummaryRoutes
  SummariesUI --> SummaryRoutes
  SummaryRoutes --> SummaryAuthorizeGate
  SummaryAuthorizeGate --> Authz["U2 authorize"]
  SummaryRoutes --> SummaryAggregator
  SummaryAggregator --> C8["U3 C8"]
  SummaryRoutes --> NarrativePort
  NarrativePort --> Bedrock["Bedrock / LangGraph"]
```

*Text fallback:* Browser uses SummariesUI and SummaryRoutes; routes authorize via U2, aggregate via C8, then optionally call Bedrock for narrative.
