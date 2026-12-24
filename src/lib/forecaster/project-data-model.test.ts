import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../../..");
const sql = readFileSync(
  path.join(root, "prisma/migrations/20261224000000_u2_projects_baseline/migration.sql"),
  "utf8",
);
const schema = readFileSync(path.join(root, "prisma/schema.prisma"), "utf8");

describe("u2 projects data model", () => {
  it("creates technology, project, and baseline tables", () => {
    expect(sql).toContain('CREATE TABLE "technologies"');
    expect(sql).toContain('CREATE TABLE "skill_suggestions"');
    expect(sql).toContain('CREATE TABLE "skill_adjacencies"');
    expect(sql).toContain('CREATE TABLE "projects"');
    expect(sql).toContain('CREATE TABLE "baseline_groups"');
    expect(sql).toContain('CREATE TABLE "baseline_role_counts"');
  });

  it("enforces a unique technology name", () => {
    expect(sql).toContain('CREATE UNIQUE INDEX "technologies_name_key"');
    expect(schema).toMatch(/name\s+String\s+@unique/);
  });

  it("enforces one baseline group per project and technology", () => {
    expect(sql).toContain('CREATE UNIQUE INDEX "baseline_groups_project_id_technology_id_key"');
    expect(schema).toContain("@@unique([projectId, technologyId])");
  });

  it("stores all five baseline roles per group", () => {
    expect(sql).toContain(`CREATE TYPE "BaselineRole" AS ENUM ('TL', 'DEV', 'QA', 'BA', 'SM')`);
    expect(sql).toContain('CREATE UNIQUE INDEX "baseline_role_counts_baseline_group_id_role_key"');
    for (const role of ["TL", "DEV", "QA", "BA", "SM"]) {
      expect(schema).toContain(role);
    }
  });

  it("indexes active projects and child lookups", () => {
    expect(sql).toContain('CREATE INDEX "projects_active_idx"');
    expect(sql).toContain('CREATE INDEX "baseline_groups_project_id_idx"');
    expect(sql).toContain('CREATE INDEX "baseline_role_counts_baseline_group_id_idx"');
    expect(sql).toContain('CREATE INDEX "skill_suggestions_technology_id_idx"');
  });
});