-- CreateEnum
CREATE TYPE "BaselineRole" AS ENUM ('TL', 'DEV', 'QA', 'BA', 'SM');

-- CreateEnum
CREATE TYPE "AdjacencyDifficulty" AS ENUM ('Low', 'Medium', 'High');

-- CreateTable
CREATE TABLE "technologies" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "technologies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_suggestions" (
    "id" TEXT NOT NULL,
    "technology_id" TEXT NOT NULL,
    "skill" TEXT NOT NULL,

    CONSTRAINT "skill_suggestions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_adjacencies" (
    "id" TEXT NOT NULL,
    "from_technology_id" TEXT NOT NULL,
    "to_technology_id" TEXT NOT NULL,
    "effort_days" INTEGER NOT NULL,
    "difficulty" "AdjacencyDifficulty" NOT NULL,

    CONSTRAINT "skill_adjacencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "account" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "baseline_groups" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "technology_id" TEXT NOT NULL,
    "skills" TEXT[],
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "baseline_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "baseline_role_counts" (
    "id" TEXT NOT NULL,
    "baseline_group_id" TEXT NOT NULL,
    "role" "BaselineRole" NOT NULL,
    "headcount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "baseline_role_counts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "technologies_name_key" ON "technologies"("name");

-- CreateIndex
CREATE INDEX "skill_suggestions_technology_id_idx" ON "skill_suggestions"("technology_id");

-- CreateIndex
CREATE UNIQUE INDEX "skill_suggestions_technology_id_skill_key" ON "skill_suggestions"("technology_id", "skill");

-- CreateIndex
CREATE UNIQUE INDEX "skill_adjacencies_from_technology_id_to_technology_id_key" ON "skill_adjacencies"("from_technology_id", "to_technology_id");

-- CreateIndex
CREATE INDEX "projects_active_idx" ON "projects"("active");

-- CreateIndex
CREATE INDEX "baseline_groups_project_id_idx" ON "baseline_groups"("project_id");

-- CreateIndex
CREATE UNIQUE INDEX "baseline_groups_project_id_technology_id_key" ON "baseline_groups"("project_id", "technology_id");

-- CreateIndex
CREATE INDEX "baseline_role_counts_baseline_group_id_idx" ON "baseline_role_counts"("baseline_group_id");

-- CreateIndex
CREATE UNIQUE INDEX "baseline_role_counts_baseline_group_id_role_key" ON "baseline_role_counts"("baseline_group_id", "role");

-- AddForeignKey
ALTER TABLE "project_ownerships" ADD CONSTRAINT "project_ownerships_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_suggestions" ADD CONSTRAINT "skill_suggestions_technology_id_fkey" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_adjacencies" ADD CONSTRAINT "skill_adjacencies_from_technology_id_fkey" FOREIGN KEY ("from_technology_id") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skill_adjacencies" ADD CONSTRAINT "skill_adjacencies_to_technology_id_fkey" FOREIGN KEY ("to_technology_id") REFERENCES "technologies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "baseline_groups" ADD CONSTRAINT "baseline_groups_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "baseline_groups" ADD CONSTRAINT "baseline_groups_technology_id_fkey" FOREIGN KEY ("technology_id") REFERENCES "technologies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "baseline_role_counts" ADD CONSTRAINT "baseline_role_counts_baseline_group_id_fkey" FOREIGN KEY ("baseline_group_id") REFERENCES "baseline_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;