# Code Summary — u1-app-shell

## Files created

| Path | Role |
|------|------|
| `src/components/shell/types.ts` | ActiveNav type |
| `src/components/shell/ThemeRoot.tsx` | Token wrapper |
| `src/components/shell/SkipLink.tsx` | Skip to main |
| `src/components/shell/BrandMark.tsx` | Product name |
| `src/components/shell/PrimaryNav.tsx` | Primary nav + optional Admin |
| `src/components/shell/SessionActions.tsx` | Sign out |
| `src/components/shell/ViewingPickerSlot.tsx` | C10 picker slot |
| `src/components/shell/AppHeader.tsx` | Header composition |
| `src/components/shell/AppMain.tsx` | Main landmark |
| `src/components/shell/AppShell.tsx` | C10 AppShell |
| `src/components/shell/AuthShell.tsx` | Slim auth chrome |
| `src/components/shell/index.ts` | Public exports |
| `src/components/shell/*.component.test.tsx` | Component tests |
| `src/components/shell/shell-isolation.test.ts` | Import isolation |

## Files modified

| Path | Change |
|------|--------|
| `src/app/globals.css` | Light enterprise tokens + shell CSS |
| `src/app/layout.tsx` | Metadata title |
| `src/app/tasks/page.tsx` | Wrap with AppShell |
| `src/app/summaries/daily/page.tsx` | Wrap with AppShell |
| `src/app/summaries/weekly/page.tsx` | Wrap with AppShell |
| `src/app/login/page.tsx` | Wrap with AuthShell |
| `src/app/register/page.tsx` | Wrap with AuthShell |
| `src/test/setup.ts` | RTL `cleanup` afterEach (fixes multi-test DOM leaks) |

## Key decisions

- ViewingPickerSlot left empty; POC `UserPicker` remains in tasks page body (NFR4.2).
- `showAdminNav` defaults false; Admin route reserved for U2.
- Sign-out calls existing `POST /api/auth/logout`.
- No Prettier / ESLint flat config added — repo has no eslint config yet; `next lint` prompts for interactive setup (deferred; mandated when CI exists).

## Tests

| Command | Result |
|---------|--------|
| `npx vitest run src/components/shell` | 26 passed |
| `npm test` | 55 passed (all green) |
| `npm run lint` | Not executed to completion — no ESLint config; Next prompts for setup |

## Deviations

- Documented lint deferral instead of adding eslint.config (plan: keep lint green once configured / prefer document if skipped).
