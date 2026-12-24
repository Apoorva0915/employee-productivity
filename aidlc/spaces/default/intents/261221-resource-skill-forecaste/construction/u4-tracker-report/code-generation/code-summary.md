# Code Summary — u4-tracker-report

## Delivered

- Reporting service (`src/lib/forecaster/report.ts`): tracker from active projects and `listMonthStatuses`, org report from `listLatestSubmitted`, matcher slot, navigation count, and the shared 2-second deadline.
- CSV builder (`src/lib/forecaster/report-csv.ts`): totals, hire-versus-reskill signal, by role, by technology, month by month with a 3-month total, and submitted lines. Formula prefixes are escaped. Values with commas, quotes, or newlines are quoted.
- Projects module read `listActiveProjects` for active project `id` and `name`. Reporting does not open forecast tables.
- Registry slot `registerMatcher`. Startup registers the navigation count from `register-contributions.ts`. The matcher is left empty until the skill matcher unit registers it.
- Routes: `GET /api/forecaster/tracker`, `GET /api/forecaster/report`, and `GET /api/forecaster/report.csv`. Management and System Admin only. 401, 403, 400, and 503 `application/problem+json` responses. Successful tracker and report bodies match C4.
- Screens: `TrackerScreen` and `ReportScreen` replace the placeholders. Loading, empty, and error with Retry are distinct. Skills are shown as text.
- This unit adds no schema change, table, or migration.

## Tests

Unit command:

```bash
npx vitest run src/lib/forecaster/report.test.ts src/lib/forecaster/report-csv.test.ts src/app/api/forecaster/tracker-report-routes.test.ts src/app/api/forecaster/report-latency.test.ts src/app/tracker/tracker.component.test.tsx src/app/report/report.component.test.tsx
```

Result: 6 files, 41 tests passed.

Full suite (`npm test`): 61 files, 312 tests passed.

The latency check uses in-memory fixtures at about 50 projects, 3 months, and about 10 rows per month, with a registered matcher. It is not a live-Postgres measurement. Team testing posture does not require a live-Postgres gate.

## Notes

- Tracker and report JSON responses are the C4 `Tracker` and `OrgReport` objects.
- An empty matcher slot still loads the report, with every filtered addition Unclassified.
- A registered matcher failure or a matcher that misses the remaining deadline returns 503 and no report data.
- Demo seed was not run.
