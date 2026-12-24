import { NextResponse } from "next/server";
import { requireForecasterAccess } from "@/lib/forecaster/http";

export async function GET() {
  const access = await requireForecasterAccess();
  if (!access.ok) return access.response;
  return NextResponse.json(access.context);
}
