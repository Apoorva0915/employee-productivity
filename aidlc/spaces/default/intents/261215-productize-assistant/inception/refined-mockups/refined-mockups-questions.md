# Refined Mockups Questions

Classic scope has no rough wireframes — design from stories + the existing POC UI (`src/app`, dark theme in `globals.css`).

## Q1 — Visual direction for productization?

A. **Evolve the POC dark theme** (keep current CSS variables / denser app chrome; polish for RBAC, edit, SSO)
B. **Light enterprise theme** (new tokens: light surfaces, clearer hierarchy for managers)
C. Keep dark, but introduce a **simple design-token layer** (document tokens; same look, easier theming later)
X. Other (please specify)

[Answer]: B

## Q2 — Task edit interaction?

A. **Inline edit** on the task row (title/due date editable in place)
B. **Side panel / drawer** for edit details
C. **Modal dialog** for edit
X. Other (please specify)

[Answer]: A

## Q3 — Manager reportee switcher?

A. **Top-of-page picker** (replace POC UserPicker): “Viewing: Me | Reportee name”
B. **Left nav** with Me + reportees list
C. **Separate /team route** with table of reportees then drill-in
X. Other (please specify)

[Answer]: A

## Q4 — Accessibility target?

A. **WCAG 2.1 AA** for all new/changed screens (keyboard, contrast, labels)
B. AA for auth + tasks only; summaries/admin best-effort this release
X. Other (please specify)

[Answer]: A
