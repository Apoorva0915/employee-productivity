# Interaction Specification

## Global chrome

- **Primary nav:** Tasks · Daily summary · Weekly summary · (Admin if Pilot Admin)
- **Reportee picker (managers):** Combobox in header; options = Me + assigned reportees only. Changing selection updates task/summary data scope and shows a persistent “Viewing {name}” banner when not Me.
- **Sign out:** Always available when authenticated.

## Task list — inline edit (US2.2)

| State | Behavior |
|-------|----------|
| Default | Row shows title, due, overdue badge; actions Edit / Complete / Delete |
| Edit | Title + due become inputs; Save commits PATCH; Cancel restores; Escape cancels |
| Loading | Buttons disabled; row aria-busy |
| Error | Inline error under row; previous values retained until successful save |
| Empty | Empty-state copy; create form still available |
| Complete | Optimistic strike-through optional; list refreshes |
| Delete | Confirm before destroy (simple confirm dialog) |

## Auth (US1.x)

- Local form + SSO button on same page.
- SSO starts redirect; return shows session or error alert.
- Lockout: disable submit + message with remaining wait (when known).

## Summaries (US4.1)

- Fetch on load; skeleton or spinner while loading.
- Bedrock error: non-blocking banner; counts always visible.
- Zero window: show zeros; hide narrative block.

## Admin assign (US6.1)

- Assign requires both selects filled; success toast + table refresh.
- Remove: confirm then DELETE relationship.

## Keyboard

- All primary actions reachable via Tab; Enter activates buttons; Escape closes edit/confirm.
- Picker: Arrow keys when expanded; Esc closes.
