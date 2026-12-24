import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../../..");
const sql = readFileSync(
  path.join(root, "prisma/migrations/20261224100000_u3_monthly_forecast/migration.sql"),
  "utf8",
);
const schema = readFileSync(path.join(root, "prisma/schema.prisma"), "utf8");

describe("u3 forecast data model", () => {
  it("creates forecast version and row tables", () => {
    expect(sql).toContain('CREATE TABLE "forecast_versions"');
    expect(sql).toContain('CREATE TABLE "forecast_rows"');
    expect(schema).toMatch(/model ForecastVersion/);
    expect(schema).toMatch(/model ForecastRow/);
  });

  it("enforces unique project-month-version and one draft per month", () => {
    expect(sql).toContain('CREATE UNIQUE INDEX "forecast_versions_project_id_month_version_key"');
    expect(sql).toContain('CREATE UNIQUE INDEX "forecast_versions_one_draft_per_month"');
    expect(sql).toContain(`WHERE "status" = 'DRAFT'`);
    expect(schema).toContain("@@unique([projectId, month, version])");
  });

  it("indexes project-month and stores row attributes", () => {
    expect(sql).toContain('CREATE INDEX "forecast_versions_project_id_month_idx"');
    expect(schema).toMatch(/change\s+Int/);
    expect(schema).toMatch(/probability\s+Int/);
    expect(schema).toMatch(/reason\s+ForecastReason/);
    expect(schema).toMatch(/createdAt/);
    expect(schema).toMatch(/updatedAt/);
  });
});