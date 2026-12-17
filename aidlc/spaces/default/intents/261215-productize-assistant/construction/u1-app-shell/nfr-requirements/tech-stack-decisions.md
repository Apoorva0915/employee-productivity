# Tech Stack Decisions — u1-app-shell

**Upstream:** `technology-stack.md` (codekb), `requirements.md` (NFR3, NFR5), team/project Code Style, C10, functional-spec.

| ID | Decision | Choice | Rationale | Alternatives rejected |
|----|----------|--------|-----------|------------------------|
| NFR3.5 | UI runtime | React 19 + Next.js 15 App Router (existing) | NFR3 mandates Next.js; brownfield already on App Router. | Separate SPA shell — would fork deploy shape. |
| NFR3.6 | Styling | Global CSS custom properties (`ThemeRoot` tokens in global stylesheet) | POC already uses global CSS; mockups specify token table; no CSS-in-JS in stack. | Tailwind / CSS-in-JS — not in affirmed stack; adds churn for shell-only. |
| NFR3.7 | Layout composition | Shared React layout components exporting C10 slots (`AppShell`, `AuthShell`) | Contract C10; feature Units compose without owning tokens. | Copy-paste headers per page — drifts theme/a11y. |
| NFR3.8 | Component tests | Vitest + Testing Library + jsdom (existing) | Team Testing Posture; shell a11y/nav behaviour unit-testable without E2E. | Playwright-only — heavier for chrome unit. |
| NFR3.9 | Format / lint | Prettier (to be configured) + `next lint` | Affirmed project Mandated rules. | Skip format — contradicts affirmed practices. |
| NFR5.1 | Delivery of shell | Same Next.js app process as monolith; no separate shell package publish this release | NFR5 manual/local; U1 embedded per unit-of-work. | npm private package — premature for pilot. |

## Stack boundary

U1 may depend on: React, Next.js layout primitives, global CSS, Testing Library.  
U1 must not add: Prisma, Bedrock SDK, iron-session, bcrypt, email clients — those belong to feature/service Units.
