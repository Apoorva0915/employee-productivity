# Logical Components — u1-app-shell

**Upstream:** `functional-spec.md`, `frontend-components.md`, NFR performance/security designs, C10, NFR5.1.

## Component inventory

| Logical component | Responsibility | Failure domain | Blast radius | Shared resources |
|-------------------|----------------|----------------|--------------|------------------|
| ThemeRoot | CSS custom properties (light enterprise tokens) | Visual only | All pages using tokens | Global stylesheet |
| AppShell | Authenticated layout + C10 slots | Layout mount | Authenticated routes | React tree |
| AuthShell | Unauthenticated slim layout | Layout mount | Auth routes | Same tokens as ThemeRoot |
| SkipLink | Keyboard skip to main | Focus management | Current page | DOM `id` on AppMain |
| AppHeader / PrimaryNav / BrandMark / SessionActions | Chrome chrome controls | UI interaction | Current session UI | Routes owned by feature Units |
| ViewingPickerSlot | Host slot for manager picker | Empty if no children | Header region only | Children from U2/U3 |
| AppMain | Main landmark + width constraint | Content region | Feature children | Feature pages |

## Isolation strategy

- **Shell ↔ domain:** no imports of IdentityAuth, TaskManagement, Prisma, Bedrock (NFR3.4).
- **Shell ↔ feature UI:** composition only via slots/children and props (`showAdminNav`, `activeNav`, `onSignOut`).
- **Failure:** a broken feature page in `main` must not prevent header/nav/sign-out from rendering (error boundary at main recommended in code-gen; shell itself stays presentational).

## Mapping to infrastructure (later)

| Logical | Physical (this release) |
|---------|-------------------------|
| All shell components | Same Next.js process / bundle as monolith (NFR5.1) |
| Theme CSS | `globals.css` (or equivalent) in app package |
| No separate shell service | Embedded Unit per unit-of-work |

```mermaid
flowchart TB
  ThemeRoot --> AppShell
  ThemeRoot --> AuthShell
  AppShell --> AppHeader
  AppShell --> AppMain
  AppHeader --> PrimaryNav
  AppHeader --> ViewingPickerSlot
  AppHeader --> SessionActions
  AppMain --> FeaturePages["Feature pages U2-U6"]
  ViewingPickerSlot --> FeaturePicker["U2/U3 picker"]
```

*Text fallback:* ThemeRoot feeds AppShell and AuthShell. AppShell contains header (nav, picker slot, sign-out) and main; feature pages and picker content come from other Units.
