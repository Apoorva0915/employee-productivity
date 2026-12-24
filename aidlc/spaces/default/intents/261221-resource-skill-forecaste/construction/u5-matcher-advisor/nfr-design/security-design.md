# Security Design — u5-matcher-advisor

**Upstream:** `security-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Defense in depth

Every matcher and advisor route checks the existing session, then calls `authorizePage(userId, "advisor")` before a read or a write. [Q1] [NFR2.2]

The existing session identifies the user. An unauthenticated request returns 401 and no matcher or advisor data. A denied signed-in caller returns 403. When authorization fails, no matcher or advisor payload is returned. [NFR2.1, NFR2.2]

## Authorization

`GET /api/forecaster/matcher`, `POST /api/forecaster/advisor/runs`, and `POST /api/forecaster/advisor/runs/{runId}/decision` each call `authorizePage(userId, "advisor")`. These actions are org-wide. They do not call `authorizeProject`.

Only Management and System Admin can open the matcher or start or decide an advisor run. A Project Manager receives 403 and no data. A signed-in user with no forecaster persona receives 403 and no data. [NFR2.3]

The matcher obtains the active project ids visible to Management or System Admin, reads the latest submitted forecasts for the three window months, and keeps only submitted forecasts whose project id is in that active set. Drafts and inactive projects are omitted. [NFR2.4]

The AI log page is owned by access. This unit fills the AI log provider. Only a System Admin can view that log. [NFR2.8]

## Stored text and personal data

Skills on the advisor screen, and advisor draft text, are rendered as non-executable text. Markup in those fields is displayed as text and is not executed. Instructions found inside skills or notes do not change the advisor's instructions or permissions. [NFR2.5]

The personal-data rule is the existing forecast free-text check: an email address, or a phone-number pattern with a run of 10 digits after ISO timestamps are removed. That same check is the single rule for drafts, edits, and the AI log. [NFR2.7, NFR2.9]

An edited draft is scanned before it is stored. A match returns 400 and stores nothing. [NFR2.7]

Every draft shown for review, and every Accept or Accept with edits decision, is scanned with that same rule before it is stored. A match, including unedited model output, returns 400 and stores nothing. A Reject decision does not accept draft text as a recommendation. [NFR2.9]

Before the first AI log write that holds prompt, tool calls, output, or edit text, those fields are scanned with the same rule. On a match, the run is unavailable, the matching payload is not stored, and the matcher stays usable. [NFR2.9]

## Outbound Gemini call

The advisor prompt may contain only aggregated counts, roles, technologies, and skills. It contains no person names, no emails, and no other personal identifiers. Prompt construction copies only those allowed fields from the matcher result. It does not copy user names, emails, or display names. [NFR2.6]

Immediately before the C12 Gemini call, the full assembled prompt string is validated against that allow-list and against the same email and 10-digit scan used for forecast notes and skills. If either check fails, Gemini is not called, the run is unavailable, and no draft is stored. [NFR2.10]

## Rate limit

The 5 advisor runs in 10 minutes limit is keyed by the signed-in `userId` and counted from that user's advisor runs stored in PostgreSQL in the previous 10 minutes. The check and the insert of the new run happen in one database transaction before any Gemini call, so two concurrent requests cannot both start a sixth run. The sixth run returns 429 and no draft. The matcher stays usable. [NFR2.11]

## Matcher entry points

The HTTP matcher route is the authorized entry: session, then `authorizePage(userId, "advisor")`, then active-project filtering, then latest submitted reads, then matching.

C9 `matchSubmittedForecasts` is a pure in-process function. It has no `userId` argument. It matches only the `SubmittedForecast[]` the caller passes. It does not read projects or forecasts on its own.

The org report calls C9 only after its own report-page authorization, and it passes only latest submitted forecasts of active projects. A Project Manager cannot reach the matcher HTTP route, and the org report already refuses a Project Manager. C9 therefore cannot be used as a persona bypass.

## Error responses

A refused or unavailable matcher or advisor response uses `application/problem+json` with `type`, `title`, `status`, and optional `detail`, as the shared contract conventions require. That envelope covers 400, 401, 403, 409, 429, and 503. A successful matcher or advisor response is `application/json`. [NFR2.1, NFR2.2, NFR2.3, NFR2.7, NFR2.9, NFR2.11]

## Transport and storage

Matcher and advisor routes inherit the existing application session cookie `epa_session` and its existing httpOnly, sameSite, and secure flags. This unit adds no separate cookie. Local delivery uses the existing local development server. The Gemini call uses the existing Gemini integration and `GEMINI_API_KEY`. The existing application owns transport and cookie policy. [NFR2.1]

## Secrets

The Gemini credential is not written to the audit log, the AI log, an API response, or an application log. Session secrets and password hashes stay out of those places as well. The Gemini URL is not logged. [NFR8.1]

## Screens

The Reskill vs hire advisor screen meets WCAG 2.1 AA. Every action is available by keyboard. Status is not conveyed by color alone. The screen works in current desktop Chrome, Edge, Firefox, and Safari. [NFR3.1, NFR4.1]

## Threat → control map

| Threat | Control |
|---|---|
| A Project Manager opens the matcher or starts an advisor run | `authorizePage(userId, "advisor")` and 403 with no data |
| A signed-in user with no forecaster persona reads org-wide matcher data | `authorizePage(userId, "advisor")` and 403 with no data |
| A handler returns matcher or advisor data without the shared page check | Shared server guard: every matcher and advisor handler calls `authorizePage(userId, "advisor")` before any read or write and returns no payload unless that call succeeds |
| Markup in skills or an advisor draft is rendered | Skills and draft text are shown as non-executable text |
| Skills or notes text is treated as an advisor instruction | Prompt construction ignores instructions inside skills or notes |
| Model output with personal data is accepted and stored | Same personal-data scan on draft, Accept, and AI log write |
| The Gemini call sends personal identifiers outside the application | Prompt allow-list, person-name exclusion, and pre-send email and 10-digit scan; fail closed without a Gemini call |
| A user starts excessive advisor runs | Per-userId transactional count of stored runs in the previous 10 minutes, 429, no Gemini call |
| The Gemini credential appears in a log or response | Credential stays in environment configuration only |
| An unauthenticated caller reads the matcher | Existing session and 401 with no data |
| A non-admin reads the AI log | System Admin only |

## Assumptions & Open Questions

None.
