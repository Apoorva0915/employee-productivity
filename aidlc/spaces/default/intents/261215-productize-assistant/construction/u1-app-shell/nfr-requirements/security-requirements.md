# Security Requirements — u1-app-shell

**Upstream:** `functional-spec.md`, `frontend-components.md`, `requirements.md` (NFR4, FR4.3), C10.  
**Unit kind:** ui — presentation chrome; authentication and authz enforcement remain U2 / feature APIs.

| ID | Requirement | Target | Source |
|----|-------------|--------|--------|
| NFR4.1 | Shell shall not embed secrets, API keys, or SESSION_SECRET values in client-visible chrome or theme modules. | No secrets in CSS/JS shell sources; env secrets stay server-side (U2/U7). | NFR4 |
| NFR4.2 | Shell shall not provide an open user-switcher or arbitrary `userId` control. | ViewingPickerSlot hosts only feature-supplied options (Me + reportees); non-managers get no picker. | NFR4, FR4.2, US5.2 |
| NFR4.3 | User-controlled strings rendered in chrome (e.g. brand text if ever dynamic, active labels) shall be escaped / text-safe; no `dangerouslySetInnerHTML` in shell components. | Default text rendering; no raw HTML injection in U1 components. | NFR4 |
| NFR4.4 | Authenticated vs anonymous chrome shall not leak feature nav or admin links to unauthenticated users. | AuthShell omits PrimaryNav, Admin, picker, Sign out; AppShell only after session (host/U2). | NFR4, FR4.3 |
| NFR4.5 | Accessibility baseline for chrome supports secure operable UI (keyboard-only use of nav, skip link, visible focus). | WCAG 2.1 AA for shell controls per functional-spec; focus not removed on nav. | Mockups Q4, NFR4 (operable UI) |
| NFR4.6 | Sign-out control shall only invoke the callback provided by IdentityAuth/U2; shell shall not clear cookies via ad-hoc client hacks that bypass server session destroy. | `onSignOut` → U2 session end path. | NFR4, C1 |

## Threat considerations (shell)

| Threat | Mitigation in U1 |
|--------|------------------|
| XSS via chrome | NFR4.3; no HTML injection in shell |
| Privilege UI leak | NFR4.4; Admin gated by `showAdminNav` from U2 |
| Impersonation UI | NFR4.2; no arbitrary user picker |
| Secret exfiltration via CSS/JS | NFR4.1 |

## Not owned by U1

- Password policy, lockout, SSO, session cookie flags — U2 (NFR4 / FR5).
- API 401/403 enforcement — U2 AccessControl + feature Units.
- Digest job privilege — U4/U5.
