# Security Design — u3-monthly-forecast

**Upstream:** `security-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Defense in depth

Every forecast route checks project activity first, then calls the existing access module before reading or changing a forecast. [Q1] [NFR2.2]

The existing session identifies the user. An unauthenticated request returns 401 and no forecast data. [NFR2.1]

## Authorization

Every forecast route for `/api/forecaster/projects/{projectId}/forecast/{month}` asks the registered project activity provider first. If the project is inactive or unknown, the route returns 404 and no forecast data for every persona, including System Admin, before `authorizeProject`. This 404 does not depend on `authorizeProject` returning 404.

A read then calls `authorizeProject(userId, projectId, "view")`. A write calls `authorizeProject(userId, projectId, "edit")`. The owning Project Manager and a System Admin may edit. Management may view and may not edit. A Management write returns 403 and changes nothing. Another Project Manager's active project returns 403 and no forecast data. [NFR2.3]

A signed-in user with no forecaster persona receives 403 and no forecast data on every forecast route. [NFR2.7]

## Window and validation

A write for a month outside the forecast window is rejected and stores nothing. A stored month that has left the window can be viewed and cannot be edited. [NFR2.4]

Request bodies are validated with Zod. An invalid row, a note longer than 280 characters, skills longer than 500 characters, or an email address or a run of 10 digits in the note or skills is refused, and the save stores nothing. [NFR2.5]

## Submitted versions

A submitted version is never changed. A stale draft save returns 409, says the draft changed, and keeps the saved draft. [NFR2.6]

## Transport and storage

Forecast routes inherit the existing application session cookie `epa_session` and its existing httpOnly, sameSite, and secure flags. Forecast adds no separate cookie. Local delivery uses the existing local development server. This unit adds no separate TLS terminator and no separate database encryption control. Forecast writes stay same-origin with the existing application. The existing application owns transport and cookie policy. [NFR2.1]

## Secrets

Session secrets, password hashes, and Gemini credentials stay out of forecast responses, audit entries, and application logs. This unit does not write the AI log. [NFR8.1]

## Screens

The forecast month meets WCAG 2.1 AA. Controls are keyboard-operable. Status shows text beside any status color. The screen works in current desktop Chrome, Edge, Firefox, and Safari. [NFR3.1, NFR4.1]

## Threat → control map

| Threat | Control |
|---|---|
| Open another manager's forecast by URL | Activity check, then server authorization, before any forecast data |
| Management edits a forecast | `authorizeProject` edit, and 403 with no change |
| Signed-in user with no persona | 403 and no forecast data |
| See an inactive project | Activity provider and 404 for every persona |
| Personal data in a note or skills | Server refusal and nothing stored |
| Edit a submitted version | Submitted versions are immutable |

## Assumptions & Open Questions

None.
