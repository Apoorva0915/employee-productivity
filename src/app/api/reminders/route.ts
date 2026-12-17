import { NextRequest } from "next/server";
import { handleGetReminders } from "@/lib/reminders/http";

export async function GET(req: NextRequest) {
  return handleGetReminders(req);
}