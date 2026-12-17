import { NextRequest } from "next/server";
import { handlePostDigestJob } from "@/lib/jobs/http";

export async function POST(req: NextRequest) {
  return handlePostDigestJob(req);
}
