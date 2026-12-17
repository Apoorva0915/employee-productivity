-- CreateIndex
CREATE INDEX "reminder_runs_user_id_channel_ran_at_idx" ON "reminder_runs"("user_id", "channel", "ran_at");