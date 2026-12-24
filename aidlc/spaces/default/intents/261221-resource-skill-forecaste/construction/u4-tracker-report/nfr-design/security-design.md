# Security Design — u4-tracker-report

**Upstream:** `security-requirements.md`, `functional-spec.md`, `contract-summary.md`.

## Defense in depth

Every tracker, report, and CSV route checks the existing session, then calls the existing access module before returning any data. [Q1] [NFR2.2]

The existing session identifies the user. An unauthenticated request returns 401 and no tracker, report, or CSV data. [NFR2.1]

## Authorization

`GET /api/forecaster/tracker` calls `authorizePage(userId, "tracker")`. `GET /api/forecaster/report` and `GET /api/forecaster/report.csv` call `authorizePage(userId, "report")`. These reads are org-wide. They do not call `authorizeProject`.

Only Management and System Admin can open the tracker, the org report, and the CSV. A Project Manager receives 403 and no data. A signed-in user with no forecaster persona receives 403 and no data. [NFR2.3]

The tracker omits inactive projects. The org report counts only active projects and only the latest submitted version of each project-month. [NFR2.4]

## Filters, CSV, and stored text

A report or CSV filter that is not a valid month, role, or view returns 400 and no report data. Query values are validated before any report payload is built. [NFR2.6]

CSV text cells that begin with =, +, -, or @ are escaped. Numeric addition and deletion cells stay numeric. [NFR2.5]
A CSV value that contains a comma, a quote, or a newline is quoted, and an embedded quote is doubled, so the value reads back unchanged.

Skills and notes on the tracker and the org report are rendered as non-executable text. Markup in those fields is displayed as text and is not executed. [NFR2.7]

## Error responses

A refused or unavailable tracker, report, or CSV response uses `application/problem+json` with `type`, `title`, `status`, and optional `detail`, as the shared contract conventions require. That envelope covers 400, 401, 403, and 503. A successful tracker or report response is `application/json`. A successful CSV response is `text/csv`. [NFR2.1, NFR2.2, NFR2.3, NFR2.6]

## Transport and storage

Tracker, report, and CSV routes inherit the existing application session cookie `epa_session` and its existing httpOnly, sameSite, and secure flags. This unit adds no separate cookie. Local delivery uses the existing local development server. This unit adds no separate TLS terminator and no separate database encryption control. These reads stay same-origin with the existing application. The existing application owns transport and cookie policy. [NFR2.1]

## Secrets

Session secrets, password hashes, and Gemini credentials stay out of tracker, report, and CSV responses, and out of application logs. This unit does not write the AI log. [NFR8.1]

## Screens

The tracker and the org report meet WCAG 2.1 AA. Every action is available by keyboard. Status is not conveyed by color alone. Both screens work in current desktop Chrome, Edge, Firefox, and Safari. [NFR3.1, NFR4.1]

## Threat → control map

| Threat | Control |
|---|---|
| A Project Manager opens the tracker, the report, or the CSV | `authorizePage` and 403 with no data |
| A signed-in user with no forecaster persona reads org-wide demand | `authorizePage` and 403 with no data |
| A CSV text cell is treated as a spreadsheet formula | Formula-prefix escape on text cells |
| A CSV value containing a comma, quote, or newline breaks the file | Quoting so the value reads back unchanged |
| Markup in skills or notes is rendered | Skills and notes are shown as non-executable text |
| An unauthenticated caller reads the report | Existing session and 401 with no data |
| An inactive project is counted | Tracker and report keep only active projects |

## Assumptions & Open Questions

None.
