-- CreateEnum
CREATE TYPE "AdvisorRunStatus" AS ENUM ('PENDING_REVIEW', 'ACCEPTED', 'ACCEPTED_WITH_EDITS', 'REJECTED', 'UNAVAILABLE');

-- CreateEnum
CREATE TYPE "AdvisorDecisionKind" AS ENUM ('ACCEPTED', 'ACCEPTED_WITH_EDITS', 'REJECTED');

-- CreateTable
CREATE TABLE "advisor_runs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "model" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "tool_calls" JSONB,
    "output" TEXT,
    "label" TEXT NOT NULL,
    "status" "AdvisorRunStatus" NOT NULL,
    "draft" JSONB,
    "edited" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "advisor_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "advisor_decisions" (
    "id" TEXT NOT NULL,
    "advisor_run_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decision" "AdvisorDecisionKind" NOT NULL,
    "edited_draft" JSONB,

    CONSTRAINT "advisor_decisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_log_entries" (
    "id" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "tool_calls" JSONB,
    "output" TEXT,
    "edited_draft" JSONB,
    "decision" "AdvisorRunStatus" NOT NULL,
    "advisor_run_id" TEXT,

    CONSTRAINT "ai_log_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "advisor_runs_user_id_at_idx" ON "advisor_runs"("user_id", "at");

-- CreateIndex
CREATE UNIQUE INDEX "advisor_decisions_advisor_run_id_key" ON "advisor_decisions"("advisor_run_id");

-- CreateIndex
CREATE INDEX "ai_log_entries_at_idx" ON "ai_log_entries"("at");

-- AddForeignKey
ALTER TABLE "advisor_runs" ADD CONSTRAINT "advisor_runs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "advisor_decisions" ADD CONSTRAINT "advisor_decisions_advisor_run_id_fkey" FOREIGN KEY ("advisor_run_id") REFERENCES "advisor_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "advisor_decisions" ADD CONSTRAINT "advisor_decisions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_log_entries" ADD CONSTRAINT "ai_log_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_log_entries" ADD CONSTRAINT "ai_log_entries_advisor_run_id_fkey" FOREIGN KEY ("advisor_run_id") REFERENCES "advisor_runs"("id") ON DELETE SET NULL ON UPDATE CASCADE;