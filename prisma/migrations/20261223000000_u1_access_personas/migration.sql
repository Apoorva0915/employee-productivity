-- CreateEnum
CREATE TYPE "ForecasterPersonaKind" AS ENUM ('PROJECT_MANAGER', 'MANAGEMENT');

-- CreateEnum
CREATE TYPE "ForecasterAuditAction" AS ENUM ('ROW_ADD', 'ROW_EDIT', 'ROW_REMOVE', 'NOTE_SAVE', 'SUBMIT', 'REVISE', 'PERSONA_CHANGE', 'OWNERSHIP_REASSIGN');

-- CreateTable
CREATE TABLE "forecaster_personas" (
    "user_id" TEXT NOT NULL,
    "persona" "ForecasterPersonaKind" NOT NULL,
    "display_name" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "forecaster_personas_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "project_ownerships" (
    "project_id" TEXT NOT NULL,
    "owner_user_id" TEXT NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_ownerships_pkey" PRIMARY KEY ("project_id")
);

-- CreateTable
CREATE TABLE "audit_entries" (
    "id" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actor_user_id" TEXT NOT NULL,
    "action" "ForecasterAuditAction" NOT NULL,
    "project_id" TEXT,
    "month" TEXT,
    "line" TEXT,
    "before" JSONB NOT NULL,
    "after" JSONB NOT NULL,

    CONSTRAINT "audit_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forecaster_demo_seeds" (
    "user_id" TEXT NOT NULL,
    "seeded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forecaster_demo_seeds_pkey" PRIMARY KEY ("user_id")
);

-- CreateIndex
CREATE INDEX "project_ownerships_owner_user_id_idx" ON "project_ownerships"("owner_user_id");

-- CreateIndex
CREATE INDEX "audit_entries_at_idx" ON "audit_entries"("at");

-- CreateIndex
CREATE INDEX "audit_entries_project_id_at_idx" ON "audit_entries"("project_id", "at");

-- AddForeignKey
ALTER TABLE "forecaster_personas" ADD CONSTRAINT "forecaster_personas_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_ownerships" ADD CONSTRAINT "project_ownerships_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_entries" ADD CONSTRAINT "audit_entries_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forecaster_demo_seeds" ADD CONSTRAINT "forecaster_demo_seeds_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Audit entries are insert-only.
CREATE OR REPLACE FUNCTION audit_entries_refuse_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'audit_entries is insert-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_entries_no_update_delete
BEFORE UPDATE OR DELETE ON "audit_entries"
FOR EACH ROW EXECUTE FUNCTION audit_entries_refuse_mutation();

CREATE TRIGGER audit_entries_no_truncate
BEFORE TRUNCATE ON "audit_entries"
FOR EACH STATEMENT EXECUTE FUNCTION audit_entries_refuse_mutation();
