# Security Requirements — u3-monthly-forecast

**Upstream:** `functional-spec.md`, `rules.md` (BR3.1–BR3.19), `requirements.md` (NFR2, NFR3, NFR4, NFR8), `contract-summary.md` (C3, C6, C8, C10, C11), `technology-stack.md`.
**Unit kind:** service — Forecast, ForecasterUI for the forecast month.

| ID | Requirement |
|---|---|
| NFR2.1 | Every forecast request uses the existing session. An unauthenticated request returns 401 and no forecast data. |
| NFR2.2 | Every forecast decision is made on the server. A named project is checked for activity before project authorization. An unknown or inactive project returns 404 and no forecast data for every persona, including System Admin. A denied request returns 403 and no forecast data. |
| NFR2.3 | The owning Project Manager and a System Admin can add, edit, remove, save, submit, and revise. Management can view every project's forecast and cannot change it. A Management write returns 403 and changes nothing. Another Project Manager's forecast returns 403 and no forecast data. |
| NFR2.4 | A write outside the forecast window is rejected and stores nothing. A stored month that has left the window can be viewed and cannot be edited. |
| NFR2.5 | The server refuses an invalid row, a note longer than 280 characters, skills longer than 500 characters, and an email address or a run of 10 digits in the note or skills. A refused save stores nothing. |
| NFR2.6 | A submitted version is never changed. A stale draft save returns 409, says the draft changed, and keeps the saved draft. |
| NFR2.7 | A signed-in user with no forecaster persona receives 403 and no forecast data on every forecast route. |
| NFR3.1 | The forecast month meets WCAG 2.1 AA. Every action is available by keyboard. Status is not conveyed by color alone. |
| NFR4.1 | The forecast month is usable in current desktop Chrome, Edge, Firefox, and Safari. |
| NFR8.1 | Session secrets, password hashes, and Gemini credentials are not written to forecast responses, audit entries, or application logs. This unit does not write the AI log. |

## Threat considerations

| Threat | Mitigation |
|---|---|
| A Project Manager opens another manager's forecast by URL | NFR2.2, NFR2.3 |
| Management submits or edits a forecast | NFR2.3 |
| Personal data is stored in a note or skills | NFR2.5 |
| A submitted version is edited in place | NFR2.6 |
| An inactive project is opened by System Admin | NFR2.2 |

## Assumptions & Open Questions

None.
