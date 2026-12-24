# Security Requirements — u4-tracker-report

**Upstream:** `functional-spec.md`, `rules.md` (BR4.1–BR4.5, BR5.1–BR5.10), `requirements.md` (NFR2, NFR3, NFR4, NFR8), `contract-summary.md` (C4, C8, C9, C10), `technology-stack.md`.
**Unit kind:** service — Reporting, ForecasterUI for Submission tracker and Org report.

| ID | Requirement |
|---|---|
| NFR2.1 | Every tracker, report, and CSV request uses the existing session. An unauthenticated request returns 401 and no tracker, report, or CSV data. |
| NFR2.2 | Every tracker, report, and CSV decision is made on the server. A denied request returns 403 and no protected data. |
| NFR2.3 | Only Management and System Admin can open the tracker, the org report, and the CSV. A Project Manager receives 403 and no data. A signed-in user with no forecaster persona receives 403 and no data. |
| NFR2.4 | The tracker omits inactive projects. The org report counts only active projects and only the latest submitted version of each project-month. |
| NFR2.5 | CSV text cells that begin with =, +, -, or @ are escaped. Numeric addition and deletion cells stay numeric. |
| NFR2.6 | A report or CSV filter that is not a valid month, role, or view returns 400 and no report data. |
| NFR2.7 | Skills and notes on the tracker and the org report are rendered as non-executable text. Markup in those fields is displayed as text and is not executed. |
| NFR3.1 | The tracker and the org report meet WCAG 2.1 AA. Every action is available by keyboard. Status is not conveyed by color alone. |
| NFR4.1 | The tracker and the org report are usable in current desktop Chrome, Edge, Firefox, and Safari. |
| NFR8.1 | Session secrets, password hashes, and Gemini credentials are not written to tracker, report, or CSV responses, or to application logs. This unit does not write the AI log. |

## Threat considerations

| Threat | Mitigation |
|---|---|
| A Project Manager opens the tracker, the report, or the CSV | NFR2.3 |
| A signed-in user with no forecaster persona reads org-wide demand | NFR2.3 |
| A CSV text cell is treated as a spreadsheet formula | NFR2.5 |
| Markup in skills or notes is rendered | NFR2.7 |
| An unauthenticated caller reads the report | NFR2.1 |

## Assumptions & Open Questions

None.
