import { NextResponse } from "next/server";
import { getSession, SessionConfigError } from "@/lib/session";
import { problemResponse } from "@/lib/api/problem";

export async function POST() {
  try {
    const session = await getSession();
    session.destroy();
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    if (err instanceof SessionConfigError) {
      return problemResponse(503, "Service Unavailable", err.message);
    }
    throw err;
  }
}