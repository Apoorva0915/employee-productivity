# Performance Requirements — u1-app-shell

**Upstream:** `functional-spec.md` (shell workflows), `requirements.md` (NFR3), `technology-stack.md`, C10 composition.  
**Unit kind:** ui — chrome only; no API latency budgets owned here.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR3.1 | Shell chrome (ThemeRoot + AppShell / AuthShell) shall paint without blocking feature data fetches. | First meaningful chrome (header + main landmark structure) interactive within **2 s** on a mid-tier laptop / local `npm run dev` warm load of an authenticated shell route with empty main. | Manual timing or Lighthouse “Speed Index” / FCP on shell-only route in local pilot. | NFR3 |
| NFR3.2 | Theme tokens shall be available as CSS custom properties on first paint of shell layouts (no FOUC to dark POC palette). | Light tokens applied before/with first paint of AppShell/AuthShell; no flash of prior dark theme. | Visual check + CSS present in global stylesheet. | NFR3, mockups |
| NFR3.3 | Primary nav and skip link shall remain responsive under normal UI interaction. | Click/keyboard activation feedback within **100 ms** perceived (no intentional artificial delay in chrome). | Manual keyboard/mouse check. | NFR3 |
| NFR3.4 | Shell shall not introduce client bundles that pull domain services (Prisma, Bedrock, auth crypto) into the chrome module graph. | AppShell / theme modules have **zero** imports of `src/lib` domain services; feature Units own data clients. | Static import review / test. | NFR3, U1 boundaries |

## Out of scope for this Unit

- API p95/p99, DB query budgets, Bedrock latency — feature / service Units.
- CDN and production edge caching — out of release hardening (requirements out of scope).
