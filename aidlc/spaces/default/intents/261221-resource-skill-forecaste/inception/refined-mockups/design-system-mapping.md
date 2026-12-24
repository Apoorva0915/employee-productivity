# Design System Mapping

## Upstream Context

This mapping follows `wireframes.md`, `user-flow.md`, `stories.md`, `requirements.md`, and `team-practices.md`. Forecaster screens keep the Project Forecaster screen structure and use the existing Employee Productivity Assistant visual language. [Q2]

## Tokens

| Token | Existing value | Use on forecaster screens |
|---|---|---|
| --bg | #eef2f4 | Page background |
| --surface | #ffffff | Cards, tables, dialogs |
| --surface-muted | #f7faf9 | Hover and muted rows |
| --text | #14212b | Body text |
| --muted | #5f7383 | Secondary text, only where contrast meets 4.5:1 |
| --accent | #0f766e | Primary buttons and current navigation |
| --accent-soft | #ccfbf1 | Current navigation background |
| --border | #d5e0e6 | Card and table borders |
| --warn | #b45309 | Draft and warning text |
| --danger | #c2410c | Error text |
| --ok | #047857 | Submitted and success text |
| --radius | 14px | Cards |
| --font-sans | Outfit, Segoe UI, sans-serif | Body and controls |
| --font-display | Fraunces, Georgia, serif | Page titles |

## Components

| Forecaster need | Existing component or style | New forecaster component |
|---|---|---|
| App frame | AppShell, AppHeader, PrimaryNav, SessionActions, SkipLink | Forecaster left menu on forecaster pages |
| Page title | .page-header, .page-title | None |
| Cards and panels | .panel, .card | Role tile, month card |
| Buttons | button, .button, .secondary | None |
| Fields | .field, native inputs | Skills input with suggestions |
| Banners | .banner-warn, .banner-error | Feedback banner |
| Tables | Existing table styles where present | Shared data table |
| Status | None dedicated | Status chip with text |

## Navigation

The existing top header carries both productivity links and the allowed forecaster links. Forecaster pages add the left menu. [Q1]

## Responsive behavior

Forecaster pages use a content width up to 1280px. Below 1024px the left menu moves under the header and wraps. Wide tables scroll inside their own region. [Q5]

## Assumptions & Open Questions

None.
