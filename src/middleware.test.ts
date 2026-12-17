import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "./middleware";

describe("middleware session gate", () => {
  it("allows /api/health without session cookie", () => {
    const res = middleware(new NextRequest("http://localhost/api/health"));
    expect(res.status).not.toBe(401);
  });

  it("allows /api/auth/login without session cookie", () => {
    const res = middleware(new NextRequest("http://localhost/api/auth/login"));
    expect(res.status).not.toBe(401);
  });

  it("blocks /api/tasks without session cookie", async () => {
    const res = middleware(new NextRequest("http://localhost/api/tasks"));
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.title).toBe("Unauthorized");
  });

  it("allows /api/jobs/digest without session cookie (job token enforced in-handler)", () => {
    const res = middleware(new NextRequest("http://localhost/api/jobs/digest"));
    expect(res.status).not.toBe(401);
  });
});
