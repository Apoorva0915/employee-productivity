-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('employee', 'manager', 'pilot_admin');

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL;

ALTER TABLE "users" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'employee',
ADD COLUMN "sso_subject" TEXT,
ADD COLUMN "failed_login_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "window_started_at" TIMESTAMP(3),
ADD COLUMN "locked_until" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "users_sso_subject_key" ON "users"("sso_subject");

-- CreateTable
CREATE TABLE "manager_reportees" (
    "id" TEXT NOT NULL,
    "manager_id" TEXT NOT NULL,
    "reportee_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "manager_reportees_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "manager_reportees_manager_id_idx" ON "manager_reportees"("manager_id");

-- CreateIndex
CREATE INDEX "manager_reportees_reportee_id_idx" ON "manager_reportees"("reportee_id");

-- CreateIndex
CREATE UNIQUE INDEX "manager_reportees_manager_id_reportee_id_key" ON "manager_reportees"("manager_id", "reportee_id");

-- AddForeignKey
ALTER TABLE "manager_reportees" ADD CONSTRAINT "manager_reportees_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_reportees" ADD CONSTRAINT "manager_reportees_reportee_id_fkey" FOREIGN KEY ("reportee_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;