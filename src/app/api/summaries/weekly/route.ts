import { NextRequest } from "next/server";
import { handleGetSummary } from "@/lib/summaries/http";

export async function GET(req: NextRequest) {
  return handleGetSummary(req, "weekly");
}
