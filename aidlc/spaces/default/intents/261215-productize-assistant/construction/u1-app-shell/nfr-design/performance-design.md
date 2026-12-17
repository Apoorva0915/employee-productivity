# Performance Design — u1-app-shell

**Upstream:** `performance-requirements.md` (NFR3.1–NFR3.4), `tech-stack-decisions.md`, `functional-spec.md`, C10.

## Strategy

Optimize for **first paint of chrome** and **zero domain-service coupling** in the shell module graph. Feature data latency is owned by feature Units.

| NFR ID | Design approach |
|--------|-----------------|
| NFR3.1 | Keep AppShell / AuthShell markup small; no data fetching in shell. Host may stream/suspense feature main independently. |
| NFR3.2 | Define light tokens in global stylesheet loaded by root layout so ThemeRoot values exist before interactive chrome. Replace POC dark defaults in the same file to avoid FOUC. |
| NFR3.3 | Nav and skip link are plain controls (no debounce, no network). Active state is CSS + `aria-current` only. |
| NFR3.4 | Shell package path (e.g. `src/components/shell/` or equivalent) imports only React/layout/CSS; lint/test guard forbidding `@/lib` domain imports. |

## Caching

| Layer | Use in U1 |
|-------|-----------|
| Browser CSS/JS cache | Rely on Next.js production asset hashing for shell CSS/JS; no custom CDN this release (NFR5). |
| Application cache | None in shell. |
| Data cache | Not applicable. |

## Budgets

- Chrome interactive structure ≤ 2 s warm local (NFR3.1).
- No intentional delays on chrome interactions (NFR3.3).

## Explicit non-goals

API pooling, query optimization, Bedrock timeouts — not U1.
