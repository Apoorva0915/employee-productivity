import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../../..");
const sql = readFileSync(path.join(root, "prisma/migrations/20261223000000_u1_access_personas/migration.sql"), "utf8");
const schema = readFileSync(path.join(root, "prisma/schema.prisma"), "utf8");

describe("u1 access data model", () => {
  it("creates the forecaster persona, ownership, audit, and demo-seed tables", () => {
    expect(sql).toContain('CREATE TABLE "forecaster_personas"');
    expect(sql).toContain('CREATE TABLE "project_ownerships"');
    expect(sql).toContain('CREATE TABLE "audit_entries"');
    expect(sql).toContain('CREATE TABLE "forecaster_demo_seeds"');
  });

  it("stores Project Manager and Management personas", () => {
    expect(sql).toContain(`CREATE TYPE "ForecasterPersonaKind" AS ENUM ('PROJECT_MANAGER', 'MANAGEMENT')`);
    expect(schema).toMatch(/enum ForecasterPersonaKind/);
  });

  it("records the forecaster audit actions", () => {
    for (const action of [
      "ROW_ADD",
      "ROW_EDIT",
      "ROW_REMOVE",
      "NOTE_SAVE",
      "SUBMIT",
      "REVISE",
      "PERSONA_CHANGE",
      "OWNERSHIP_REASSIGN",
    ]) {
      expect(sql).toContain(`'${action}'`);
    }
  });

  it("refuses update and delete of audit entries", () => {
    expect(sql).toContain("BEFORE UPDATE OR DELETE ON \"audit_entries\"");
    expect(sql).toContain("audit_entries is insert-only");
  });

  it("refuses truncate of audit entries", () => {
    expect(sql).toContain('BEFORE TRUNCATE ON "audit_entries"');
    expect(sql).toContain("FOR EACH STATEMENT");
  });

  it("indexes ownership by owner and audit entries by time", () => {
    expect(sql).toContain('CREATE INDEX "project_ownerships_owner_user_id_idx"');
    expect(sql).toContain('CREATE INDEX "audit_entries_at_idx"');
    expect(sql).toContain('CREATE INDEX "audit_entries_project_id_at_idx"');
  });

  it("keeps the existing user role and adds the forecaster relations", () => {
    expect(schema).toContain("forecasterPersona ForecasterPersona?");
    expect(schema).toContain("ownedProjects");
    expect(schema).toContain("auditEntries");
    expect(schema).toContain("forecasterDemoSeed");
    expect(schema).toMatch(/enum UserRole/);
  });
});
