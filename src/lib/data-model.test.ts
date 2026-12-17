import { readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");

describe("data model / database behavior", () => {
  it("migration enables pgvector and creates users, tasks, reminder_runs", () => {
    const sql = readFileSync(
      path.join(root, "prisma/migrations/20251215000000_init/migration.sql"),
      "utf8",
    );
    expect(sql).toContain('CREATE EXTENSION IF NOT EXISTS vector');
    expect(sql).toContain('CREATE TABLE "users"');
    expect(sql).toContain('CREATE TABLE "tasks"');
    expect(sql).toContain('CREATE TABLE "reminder_runs"');
    expect(sql).toContain('"password_hash"');
    expect(sql).toContain('"due_date"');
    const u2 = readFileSync(
      path.join(root, "prisma/migrations/20251216000000_u2_foundation/migration.sql"),
      "utf8",
    );
    expect(u2).toContain("manager_reportees");
    expect(u2).toContain("UserRole");
    expect(u2).toContain("sso_subject");
    expect(sql).toContain('"user_id"');
    expect(sql).toContain('FOREIGN KEY ("user_id") REFERENCES "users"("id")');
  });

  it("Prisma schema maps required columns and TaskStatus enum", () => {
    const schema = readFileSync(path.join(root, "prisma/schema.prisma"), "utf8");
    expect(schema).toContain("extensions = [vector]");
    expect(schema).toContain('@@map("users")');
    expect(schema).toContain('@@map("tasks")');
    expect(schema).toContain('@@map("reminder_runs")');
    expect(schema).toContain("enum TaskStatus");
    expect(schema).toContain("pending");
    expect(schema).toContain("completed");
    expect(schema).toContain("ManagerReportee");
    expect(schema).toContain("enum UserRole");
    expect(schema).toContain("ssoSubject");
    expect(schema).toContain("@@index([userId])");
  });
});
