import { NextRequest } from "next/server";
import { handleGetReminders } from "@/lib/reminders/http";

/** Cutover alias for C3 — same session, C7, and subjectUserId controls as GET /api/reminders. */
export async function GET(req: NextRequest) {
  return handleGetReminders(req);
}