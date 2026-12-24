# Accessibility Checklist

## Upstream Context

Forecaster screens meet WCAG 2.1 AA, as required by `requirements.md` and `stories.md`. This checklist follows `wireframes.md`, `user-flow.md`, and `team-practices.md`.

## Checklist

| Check | Requirement | How the forecaster meets it |
|---|---|---|
| Keyboard | Every forecaster action is available by keyboard | Native links, buttons, selects, radios, and textareas |
| Focus | Visible focus | Existing 2px accent focus ring |
| Skip link | Skip to content | Existing SkipLink |
| Labels | Visible labels | Every field has a visible label |
| Status | Not colour alone | Status chips and signed numbers include text |
| Contrast | 4.5:1 text, 3:1 UI | Existing tokens, checked before use |
| Headings | Logical order | One h1 per page, h2 for sections |
| Tables | Headers | Native table headers and captions |
| Dialogs | Focus trap and Escape | Add people, confirmation, and reassign dialogs |
| Errors | Text errors | Field errors under the field |
| Zoom | 200% zoom | Every forecaster action stays reachable |
| Motion | Reduced motion | Existing prefers-reduced-motion rule |
| Language | Page language | Existing lang attribute |

## Assumptions & Open Questions

None.
