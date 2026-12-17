# Frontend Components — u1-app-shell

**Upstream:** `functional-spec.md`, C10 `app-shell-slots`, refined mockups, interaction-spec (global chrome).  
**Consumers:** Feature Units compose screens inside these components; they own page bodies and domain forms.

## Hierarchy

```
ThemeRoot (CSS custom properties)
└── AppShell
    ├── SkipLink
    ├── AppHeader
    │   ├── BrandMark
    │   ├── PrimaryNav          ← headerNav slot default / override
    │   ├── ViewingPickerSlot   ← viewingPicker slot (optional)
    │   └── SessionActions      ← Sign out (wires to U2 action)
    └── AppMain                 ← main slot
        └── {children / page}
AuthShell (variant)
└── BrandMark + AppMain (centered narrow) — no PrimaryNav / picker / sign-out
```

## Component catalogue

### ThemeRoot
- **Responsibility:** Publish light-enterprise tokens as custom properties used by all descendants.
- **Props / inputs:** none (tokens fixed this release) or optional override map for tests.
- **Tokens (logical):** `bg`, `surface`, `text`, `muted`, `accent`, `border`, `warn`, `danger`, `ok` — values per mockups (`#F5F7FA`, `#FFFFFF`, `#1A2332`, `#5B6B7C`, `#2563EB`, `#D8DEE6`, amber/red/green AA on white).
- **State:** none.
- **A11y:** tokens chosen for AA contrast; do not invert to dark without a new design pass.

### AppShell
- **Responsibility:** Authenticated layout composition (C10).
- **Props:** `children` (main); optional slot nodes `headerNav`, `viewingPicker`; `showAdminNav: boolean`; `activeNav: 'tasks' | 'daily' | 'weekly' | 'admin' | null`.
- **Slots:** `headerNav`, `viewingPicker`, `main` (C10).
- **Behaviour:** Renders SkipLink → AppHeader → AppMain; max content width ~960px for main.
- **Does not:** fetch session, authorize, or load reportees.

### AuthShell
- **Responsibility:** Unauthenticated slim chrome for `/login`, `/register` (and SSO return messaging chrome).
- **Props:** `children`.
- **Layout:** centered column ~400px; brand above children.
- **Does not:** render feature nav or viewing picker.

### SkipLink
- **Props:** `targetId` (default main landmark id).
- **Interaction:** First in tab order; on activate, moves focus to main.

### AppHeader
- **Contains:** BrandMark, PrimaryNav (or `headerNav` override), ViewingPickerSlot, SessionActions.
- **Landmark:** banner.

### BrandMark
- **Content:** “Productivity Assistant” (and optional logo placeholder).
- **Interaction:** Optional link to default authenticated home (`/tasks`) when session present; plain text on auth pages.

### PrimaryNav
- **Items:** Tasks → `/tasks`; Daily summary → daily summary route; Weekly summary → weekly summary route; Admin → admin route **if** `showAdminNav`.
- **State:** `activeNav` highlights current item (weight/underline + colour, not colour alone).
- **A11y:** `navigation` landmark; current page indicated with `aria-current="page"`.
- **Keyboard:** Tab between links; Enter activates.

### ViewingPickerSlot
- **Responsibility:** Host only — renders children provided by feature Unit (combobox implementation lives in U2/U3).
- **When empty / null children:** render nothing (non-managers).
- **Shell does not:** invent user lists or open `userId` override UI.

### SessionActions
- **Controls:** Sign out control.
- **Props:** `onSignOut` callback (U2 wires API); `busy?: boolean`.
- **States:** idle | busy (disabled while sign-out in flight).
- **A11y:** button with accessible name “Sign out”.

### AppMain
- **Landmark:** `main` with stable `id` for SkipLink.
- **Props:** `children`; optional `maxWidth` (default ~960px).

## Interaction flows (chrome only)

| Flow | Steps |
|------|-------|
| Nav change | Activate PrimaryNav item → route change → `activeNav` updates → main children swap (feature) |
| Sign out | Activate Sign out → `onSignOut` → on success host switches to AuthShell (U2) |
| Skip to content | Activate SkipLink → focus AppMain |
| Picker (hosted) | Feature Unit owns expand/select/Esc; shell only positions slot in header |

## Form validation

None in U1. Auth, task, admin, and summary forms belong to feature Units.

## API integration points

| Concern | Owner | Shell role |
|---------|-------|------------|
| Session / sign-out | U2 (C1) | Invokes provided `onSignOut`; no direct domain calls |
| Admin capability | U2 | Receives `showAdminNav` boolean |
| Reportee list / viewing subject | U2 / U3 | Fills `viewingPicker` slot |
| Tasks / summaries / reminders UI | U3 / U4 / U6 | Render inside `main` |

Shell introduces **no** new HTTP contracts beyond consuming C10 composition.

## Validation / edge cases (chrome)

| Corner | Behaviour |
|--------|-----------|
| Missing session on feature route | Host redirects to auth (U2); shell not rendered as AuthFull |
| `showAdminNav` false | Admin link omitted |
| Empty picker children | Slot collapses; no placeholder users |
| Very long brand / nav labels | Wrap or truncate without horizontal page overflow |
| Narrow viewport | Nav wraps; main remains scrollable; touch targets ≥ 44px where practical |
| Reduced motion | No decorative motion required for chrome |

## Out of scope for this Unit

- Inline task edit, reminder banner, summary narrative, admin assign table — feature Units.
- Theme switcher / dark mode.
- Health status in primary nav (US7.1 is ops, not primary nav).
