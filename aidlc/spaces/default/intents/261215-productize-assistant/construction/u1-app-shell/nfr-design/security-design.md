# Security Design — u1-app-shell

**Upstream:** `security-requirements.md` (NFR4.1–NFR4.6), `functional-spec.md`, C10, `contract-summary.md`.

## Defense in depth (chrome layer)

| Layer | U1 control |
|-------|------------|
| Secrets | No env secrets in client shell modules (NFR4.1). |
| Authn UI gating | AuthShell vs AppShell selected by host based on session presence from U2 — shell never invents session (NFR4.4). |
| Authz UI | `showAdminNav` boolean from U2; ViewingPickerSlot is host-only for feature children (NFR4.2). |
| XSS | Text-only rendering in BrandMark / nav labels; forbid raw HTML APIs in shell components (NFR4.3). |
| Session end | Sign-out invokes U2 `onSignOut` only (NFR4.6). |
| Operable UI | Skip link, focus rings, landmarks (NFR4.5) — reduces lock-out for keyboard-only users. |

## AuthShell vs C10

C10 names **AppShell** as the shared composition export. **AuthShell** is a slim variant of the same chrome family for unauthenticated routes:

- Same token set (`bg` … `ok`).
- Slots: effectively `main` only (no `headerNav` / `viewingPicker` populated).
- Consumers (U2 auth pages) compose AuthShell the same way feature pages compose AppShell — document AuthShell as a C10-compatible layout export in code generation (additive to C10 notes).

## CSRF / cookies

Shell does not set cookies. CSRF and cookie flags are U2 concerns on auth APIs.

## Headers

Shell does not own HTTP security headers (CSP, HSTS) — app root / hosting (later U7/ops). Shell must remain CSP-friendly (no inline script requirements for chrome).

## Threat → control map

| Threat | Control |
|--------|---------|
| XSS in chrome | NFR4.3 text rendering |
| Privilege UI leak | AuthShell + `showAdminNav` |
| Arbitrary user switcher | Empty picker slot for non-managers |
| Secret in bundle | NFR4.1 import/env policy |
