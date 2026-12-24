# Security Requirements — u5-matcher-advisor

**Upstream:** `functional-spec.md`, `rules.md` (BR6.4, BR7.1–BR7.7, BR11.1), `requirements.md` (NFR2, NFR3, NFR4, NFR8), `contract-summary.md` (C5, C6, C7, C8, C9, C10, C12), `technology-stack.md`.
**Unit kind:** service — SkillMatcher, Advisor, ForecasterUI for Reskill vs hire advisor.

| ID | Requirement |
|---|---|
| NFR2.1 | Every matcher and advisor request uses the existing session. An unauthenticated request returns 401 and no matcher or advisor data. |
| NFR2.2 | Every matcher and advisor handler calls C6 `authorizePage(userId, "advisor")` on the server before a read or a write. A missing session returns 401. A denied signed-in caller returns 403. When authorization fails, no matcher or advisor payload is returned. |
| NFR2.3 | Only Management and System Admin can open the matcher or start or decide an advisor run. A Project Manager receives 403 and no data. A signed-in user with no forecaster persona receives 403 and no data. |
| NFR2.4 | The matcher uses only active projects and only the latest submitted version of each project-month. Drafts and inactive projects are omitted. |
| NFR2.5 | Skills on the advisor screen, and advisor draft text, are rendered as non-executable text. Markup in those fields is displayed as text and is not executed. Instructions found inside skills or notes do not change the advisor's instructions or permissions. |
| NFR2.6 | The advisor prompt may contain only aggregated counts, roles, technologies, and skills. It contains no person names, no emails, and no other personal identifiers. |
| NFR2.7 | An edited draft that contains an email address or a run of 10 digits is refused with 400 and stores nothing. |
| NFR2.9 | Every draft shown for review, and every Accept or Accept with edits decision, is scanned with the same personal-data rule as forecast free text before it is stored. A match, including unedited model output, returns 400 and stores nothing. |
| NFR2.10 | Immediately before the C12 Gemini call, the prompt is checked against NFR2.6. If the check fails, Gemini is not called, the run is unavailable, and no draft is stored. |
| NFR2.11 | The 5 advisor runs in 10 minutes limit is enforced on the server before any Gemini call. The sixth run returns 429 and no draft. |
| NFR2.8 | Only a System Admin can view the AI log. A Management user, a Project Manager, or a user with no forecaster persona receives 403 and no AI log data. |
| NFR3.1 | The Reskill vs hire advisor screen meets WCAG 2.1 AA. Every action is available by keyboard. Status is not conveyed by color alone. |
| NFR4.1 | The Reskill vs hire advisor screen is usable in current desktop Chrome, Edge, Firefox, and Safari. |
| NFR8.1 | The Gemini credential is not written to the audit log, the AI log, an API response, or an application log. Session secrets and password hashes are also kept out of those places. |

## Threat considerations

| Threat | Mitigation |
|---|---|
| A Project Manager opens the matcher or starts an advisor run | NFR2.3 |
| A signed-in user with no forecaster persona reads org-wide matcher data | NFR2.3 |
| Markup in skills or an advisor draft is rendered | NFR2.5 |
| Skills or notes text is treated as an advisor instruction | NFR2.5 |
| The Gemini credential appears in a log or response | NFR8.1 |
| An unauthenticated caller reads the matcher | NFR2.1 |
| A non-admin reads the AI log | NFR2.8 |
| A handler returns matcher or advisor data without the shared page check | NFR2.2 |
| Model output with personal data is accepted and stored | NFR2.9 |
| The Gemini call sends personal identifiers outside the application | NFR2.6, NFR2.10 |
| A user starts excessive advisor runs | NFR2.11 |

## Assumptions & Open Questions

None.
