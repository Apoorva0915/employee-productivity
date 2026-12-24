-- CreateEnum
CREATE TYPE "ForecastVersionStatus" AS ENUM ('DRAFT', 'FINAL');

-- CreateEnum
CREATE TYPE "ForecastReason" AS ENUM ('NEW_PROJECT', 'EXISTING_ACCOUNT');

-- CreateTable
CREATE TABLE "forecast_versions" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "ForecastVersionStatus" NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "submitted_by" TEXT,
    "submitted_at" TIMESTAMP(3),
    "revision" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "forecast_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forecast_rows" (
    "id" TEXT NOT NULL,
    "forecast_version_id" TEXT NOT NULL,
    "role" "BaselineRole" NOT NULL,
    "technology_id" TEXT NOT NULL,
    "skills" TEXT NOT NULL DEFAULT '',
    "change" INTEGER NOT NULL,
    "probability" INTEGER NOT NULL,
    "reason" "ForecastReason" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "forecast_rows_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "forecast_versions_project_id_month_idx" ON "forecast_versions"("project_id", "month");

-- CreateIndex
CREATE UNIQUE INDEX "forecast_versions_project_id_month_version_key" ON "forecast_versions"("project_id", "month", "version");

-- CreateIndex
CREATE UNIQUE INDEX "forecast_versions_one_draft_per_month" ON "forecast_versions"("project_id", "month") WHERE "status" = 'DRAFT';

-- CreateIndex
CREATE INDEX "forecast_rows_forecast_version_id_idx" ON "forecast_rows"("forecast_version_id");

-- AddForeignKey
ALTER TABLE "forecast_versions" ADD CONSTRAINT "forecast_versions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forecast_versions" ADD CONSTRAINT "forecast_versions_submitted_by_fkey" FOREIGN KEY ("submitted_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forecast_rows" ADD CONSTRAINT "forecast_rows_forecast_version_id_fkey" FOREIGN KEY ("forecast_version_id") REFERENCES "forecast_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forecast_rows" ADD CONSTRAINT "forecast_rows_technology_id_fkey" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;