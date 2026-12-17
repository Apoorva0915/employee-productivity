# Functional Spec — u1-app-shell

**Unit:** U1 `u1-app-shell` (kind: ui)  
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md`, `requirements.md`, `components.md` (WebApp shell), `contract-summary.md` (C10), refined mockups / interaction-spec.  
**Stories supported (chrome only):** US1.1–US1.3, US2.1–US2.2, US4.1, US6.1 — feature acceptance criteria are owned by U2/U3/U6; this Unit owns shared chrome, theme tokens, layout slots, and accessibility baseline.

## Scope

Deliver the shared application chrome that feature screens compose into:

- Light enterprise visual tokens (replace POC dark palette)
- Authenticated header: product name/logo area, primary nav, optional viewing picker slot, sign-out control
- Unauthenticated chrome: centered auth content width, brand title, no feature nav
- Main content slot with constrained width
- WCAG 2.1 AA baseline for chrome (contrast, keyboard focus, skip link, landmarks)

Does **not** own: authentication, RBAC, task CRUD, reminders, summaries, org assign, or any domain entities.

## Derived entity view

U1 owns no domain entities. Feature Units own User, Task, ManagerReportee, ReminderRun.

```mermaid
flowchart TB
  AppShell["AppShell chrome"]
  AppShell --> HeaderNav["headerNav slot"]
  AppShell --> ViewingPicker["viewingPicker slot"]
  AppShell --> Main["main slot"]
  HeaderNav -.-> FeaturePages["Feature pages U2–U6"]
  ViewingPicker -.-> FeaturePages
  Main -.-> FeaturePages
```

*Text fallback:* AppShell exposes headerNav, viewingPicker, and main slots; feature pages from U2–U6 fill those slots. No entity boxes.

## Derived rules summary

No `rules.md` for this ui Unit. Behavioural rules for chrome are in the workflows and state transitions below; business rules for auth/tasks/RBAC live in later Units’ designs.

| ID | Statement | Applies |
|----|-----------|---------|
| SHELL-1 | Authenticated pages use AppShell with full header; auth pages use slim chrome without feature nav | All S1 vs S2–S5 |
| SHELL-2 | Theme tokens are light-enterprise only this release (no dark mode toggle) | Global |
| SHELL-3 | Viewing picker slot is present for managers; empty when actor has no reportees (feature Unit fills options) | Header |
| SHELL-4 | Skip link targets main content; all chrome controls are keyboard reachable | A11y |

## Workflows

### WF1 — Authenticated page load (chrome)

Stories: US2.1, US2.2, US4.1, US6.1 (shell portion)

1. User has a valid session (session ownership: U2).
2. AppShell renders light background (`bg`), surface header bar, brand mark / “Productivity Assistant”.
3. Primary nav shows: Tasks · Daily summary · Weekly summary; Admin link only when actor is pilot admin (capability signal from U2; shell only shows/hides the link).
4. If manager capability: viewingPicker slot is shown (content from feature Unit); else slot empty/hidden.
5. Sign-out control is always visible when authenticated; activating it hands off to U2 sign-out flow.
6. Main slot renders the feature page; content max width ~960px.
7. Skip link (“Skip to content”) moves focus to main landmark.

### WF2 — Unauthenticated auth page (chrome)

Stories: US1.1–US1.3 (shell portion)

1. User is not signed in.
2. Slim chrome: brand title, no Tasks/Summaries/Admin nav, no viewing picker, no sign-out.
3. Main content centered ~400px width for login/register forms (form bodies owned by U2).
4. Focus order: brand → form controls (U2) → SSO / register links (U2).

### WF3 — Navigation between feature areas

1. User activates a primary nav item (Tasks, Daily summary, Weekly summary, or Admin when visible).
2. Shell highlights the active nav item for the current route.
3. Main slot content is replaced by the target feature page (owned by U3/U6/U2); chrome persists.
4. Viewing picker selection (if any) remains until changed or session ends — scope application is feature Units’ responsibility.

### WF4 — Viewing context chrome (manager)

Stories: US5.1 shell support via shared chrome (picker content: U2/U3)

1. Manager with reportees: viewingPicker slot populated by feature Unit (Me + reportees only).
2. When selection ≠ Me, feature Unit shows “Viewing {name}” banner in main; shell keeps picker visible.
3. Zero reportees: picker shows empty-state option set from feature Unit (“No reportees assigned”); shell does not invent other users.
4. Non-managers: picker slot not offered (US5.2 UI constraint enforced by feature Unit; shell does not expose arbitrary user switcher).

## Screen / chrome state machine

| State | Trigger | Next | Notes |
|-------|---------|------|-------|
| `anon-slim` | No session | — | Auth routes |
| `auth-full` | Session present | — | Feature routes |
| `auth-full` + picker hidden | Non-manager | — | Slot empty |
| `auth-full` + picker shown | Manager | — | Slot filled by consumer |
| Nav active item | Route change | Same chrome state | Visual only |
| Focus in chrome | Tab / skip link | Main or control | AA keyboard path |

```mermaid
stateDiagram-v2
  [*] --> AnonSlim: no session
  [*] --> AuthFull: session
  AnonSlim --> AuthFull: sign-in success (U2)
  AuthFull --> AnonSlim: sign-out (U2)
  AuthFull --> AuthFull: nav / picker change
```

*Text fallback:* Unauthenticated uses slim chrome; after sign-in, full chrome; sign-out returns to slim. Nav and picker changes stay in authenticated chrome.

## Accessibility baseline (chrome)

- Contrast: text/muted/accent/status tokens meet WCAG 2.1 AA on white/surface (mockup palette).
- Focus: visible focus ring on nav links, sign-out, skip link, and slot-hosted interactive chrome.
- Landmarks: banner (header), navigation, main.
- Skip link is first focusable element on authenticated and auth layouts.
- Do not rely on colour alone for “active nav” — also use weight or underline.

## Integration (C10)

AppShell composition contract:

| Export | Kind | Slots / tokens |
|--------|------|----------------|
| AppShell | layout | slots: `headerNav`, `viewingPicker`, `main`; tokens: `bg`, `surface`, `text`, `muted`, `accent`, `border`, `warn`, `danger`, `ok` |

Consumers: u2-foundation, u3-tasks, u4-reminders, u6-summaries compose pages inside AppShell; they do not redefine global tokens.

## Assumptions & Open Questions

### Assumptions
- Light-only theme this release (mockups Q1); dark mode out of scope.
- Product display name remains “Productivity Assistant” as in S1 mockup.
- Admin nav visibility is driven by a boolean/capability from U2; shell does not call OrgHierarchy itself.
- Mobile: chrome stacks or wraps nav without introducing a separate mobile IA this release (content still usable at narrow widths).

### Open Questions
None.
