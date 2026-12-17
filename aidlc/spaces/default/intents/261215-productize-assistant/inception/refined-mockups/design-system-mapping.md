# Design System Mapping

No external component library today — map to lightweight primitives evolving from POC markup + CSS variables.

| UI need | Primitive | Notes |
|---------|-----------|--------|
| Page shell | `AppShell` | Header nav + main |
| Card / panel | `.card` / `Surface` | White surface, border, radius 8 |
| Primary button | `Button` variant=primary | Accent fill, AA contrast |
| Secondary / ghost | `Button` variant=secondary | Border only |
| Text field | `TextField` | Label + input + error |
| Date field | `DateField` | Native date or accessible picker |
| Banner | `Banner` info/warn/error | Reminder + Bedrock error |
| Combobox | `ReporteePicker` | Me + reportees |
| Task row | `TaskRow` | View + inline edit modes |
| Empty state | `EmptyState` | Icon optional + copy |
| Confirm | `ConfirmDialog` | Delete / remove |
| Table | `DataTable` | Admin relationships |

## Responsive

| Breakpoint | Behavior |
|------------|----------|
| ≥900px | Full header; task columns visible |
| <900px | Nav collapses to simple links wrap; task actions stack under title |
| <480px | Create form stacks; picker full-width |

## Tokens

Document in `globals.css` as CSS variables listed in `mockups.md`; Prettier does not affect tokens — keep token names stable for theming later.
