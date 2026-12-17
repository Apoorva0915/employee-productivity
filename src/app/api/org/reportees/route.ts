import { NextResponse } from "next/server";
import { requireSession } from "@/lib/api/auth";
import { listReporteesForManager } from "@/lib/org/service";

export async function GET() {
  const auth = await requireSession();
  if ("response" in auth) {
    return auth.response;
  }

  const reportees = await listReporteesForManager(auth.user.userId);
  return NextResponse.json({ reportees });
}