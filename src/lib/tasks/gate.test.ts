import { describe, expect, it, vi } from "vitest";

const { authorizeMock } = vi.hoisted(() => ({
  authorizeMock: vi.fn(),
}));

vi.mock("@/lib/authorize", () => ({
  authorize: (...args: unknown[]) => authorizeMock(...args),
}));

import { authorizeForSubject, createTaskBodySchema, patchTaskBodySchema } from "@/lib/tasks/gate";

describe("task gate / validation", () => {
  it("rejects blank or whitespace-only titles on create", () => {
    expect(createTaskBodySchema.safeParse({ title: "   " }).success).toBe(false);
    expect(createTaskBodySchema.safeParse({ title: "ok" }).success).toBe(true);
  });

  it("rejects blank title on patch when provided", () => {
    expect(patchTaskBodySchema.safeParse({ title: "  " }).success).toBe(false);
  });

  it("maps authorize deny to 401/403 problem responses", async () => {
    authorizeMock.mockResolvedValueOnce({ allowed: false, reason: "unauthenticated" });
    const unauth = await authorizeForSubject("a", "b", "read");
    expect(unauth?.status).toBe(401);
    expect(unauth?.headers.get("Content-Type")).toBe("application/problem+json");

    authorizeMock.mockResolvedValueOnce({ allowed: false, reason: "forbidden" });
    const forbidden = await authorizeForSubject("a", "b", "read");
    expect(forbidden?.status).toBe(403);
  });

  it("returns null when authorize allows", async () => {
    authorizeMock.mockResolvedValue({ allowed: true });
    await expect(authorizeForSubject("u1", "u1", "mutate")).resolves.toBeNull();
  });
});