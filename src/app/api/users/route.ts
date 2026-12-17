import { NextResponse } from "next/server";
import { requireSession } from "@/lib/api/auth";
import { listUsersExcept } from "@/lib/tasks/repository";

export async function GET() {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;
  const users = await listUsersExcept(auth.user.userId);
  return NextResponse.json({ users });
}