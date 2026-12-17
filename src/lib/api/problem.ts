import { NextResponse } from "next/server";

export type ProblemDetail = {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
};

export function problemResponse(
  status: number,
  title: string,
  detail?: string,
  type = "about:blank",
): NextResponse {
  const body: ProblemDetail = { type, title, status, ...(detail ? { detail } : {}) };
  return NextResponse.json(body, {
    status,
    headers: { "Content-Type": "application/problem+json" },
  });
}