# Accessibility Checklist (WCAG 2.1 AA)

**Scope:** All new/changed screens this release [Q4 A].

## Perceivable

- [ ] Text/background contrast ≥ 4.5:1 for body text; ≥ 3:1 for large/UI chrome
- [ ] Status not by color alone (overdue badge includes text “Overdue”)
- [ ] Images/icons decorative have empty alt; informative icons have text

## Operable

- [ ] Full keyboard path for login, SSO focus return, task CRUD inline edit, picker, admin assign
- [ ] Visible focus ring on interactive controls
- [ ] No keyboard trap in edit mode or dialogs
- [ ] Touch targets ≥ 44×44 CSS px where feasible on mobile

## Understandable

- [ ] Form fields have associated `<label>` (or aria-label)
- [ ] Errors announced and tied to fields (`aria-describedby` / `aria-invalid`)
- [ ] “Viewing {name}” banner when manager scope ≠ self
- [ ] Consistent nav labels across pages

## Robust

- [ ] Semantic landmarks: `header`, `nav`, `main`
- [ ] Buttons are `<button>`; links are `<a>`
- [ ] Live regions for banners/toasts where content updates asynchronously (`aria-live="polite"`)
- [ ] `data-testid` retained/extended for automation without harming a11y

## Screen-specific notes

| Screen | Extra |
|--------|--------|
| Auth | Password fields `autocomplete`; lockout message not only color |
| Tasks | Edit mode announces “editing”; Save/Cancel labeled |
| Summaries | Error banner is role=alert or aria-live assertive for Bedrock fail |
| Admin | Table headers; Remove confirm focus returns to trigger |
