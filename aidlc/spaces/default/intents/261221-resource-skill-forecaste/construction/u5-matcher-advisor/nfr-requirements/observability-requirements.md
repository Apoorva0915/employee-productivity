# Observability Requirements — u5-matcher-advisor

**Upstream:** `functional-spec.md`, `requirements.md`.

| ID | Requirement |
|---|---|
| NFR5.5 | Matcher and advisor failures, refused access, rate-limit refusals, Gemini failures, and database failures are logged with the existing application logger. Logs do not contain session secrets, password hashes, Gemini credentials, note text, or skills text. |
| NFR5.6 | Every advisor run stores the prompt, tool calls, output, model, user, and time in the insert-only AI log. Edits and the decision are linked to that run. The AI log cannot be edited. |
| NFR1.4 | Each matcher request logs its elapsed milliseconds with the existing application logger. A local check at about 50 projects, 3 months, and about 10 rows per month confirms that 95 percent of those requests return in under 2 seconds. A request that exceeds 2 seconds is logged as over budget. |

## Assumptions & Open Questions

None.
