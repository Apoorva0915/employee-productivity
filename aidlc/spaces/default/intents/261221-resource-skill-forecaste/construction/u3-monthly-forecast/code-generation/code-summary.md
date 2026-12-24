# Code Summary — u3-monthly-forecast

## Delivered

- Prisma models `ForecastVersion` and `ForecastRow` with migration `20261224100000_u3_monthly_forecast` (unique project-month-version, index on project-month, partial unique index for one DRAFT per project-month).
- Forecast service (`src/lib/forecaster/forecast.ts`): open month, row CRUD, note save, submit with draft row lock, revise, `listMonthStatuses`, `listLatestSubmitted`, Phoenix demo submission helper.
- HTTP routes under `/api/forecaster/projects/{projectId}/forecast/{month}` with activity-before-authorize, Management read-only, 401/403/404/409/400/503 behaviour.
- Forecast month screen (`ForecastMonthScreen`) replacing the placeholder; loading, empty, error with Retry; role tiles; note and skills as text; removal confirmation; unsaved-input warning.
- Registry: month-status provider and `u3-monthly-forecast` seed contributor registered from `register-contributions.ts`.
- Projects catalog now treats a missing or failing month-status provider as unavailable (503), not as Not started.
- The forecast page checks project activity before project authorization, and the Add people form suggests baseline skills and the seeded skill list for the chosen technology.
- `forecast-http.test.ts` checks the real gate: an inactive project returns 404 for System Admin before `authorizeProject`.

## Tests

Command (from unit-test-instructions.md):

```bash
npx vitest run src/lib/forecaster/forecast.test.ts src/lib/forecaster/forecast-seed.test.ts src/lib/forecaster/forecast-data-model.test.ts src/lib/forecaster/forecast-http.test.ts src/app/api/forecaster/forecast-routes.test.ts src/app/projects/forecast.component.test.tsx
```

Regression: `src/lib/forecaster/projects.test.ts` and `src/app/projects` updated and green.

## Notes

- Migration applied locally via `prisma migrate deploy`.
- Demo forecast seed runs only as part of `seedForecasterAccess` when `FORECASTER_DEMO_PASSWORD` is set; no password is logged.