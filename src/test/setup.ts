import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

if (!process.env.SESSION_SECRET?.trim()) {
  process.env.SESSION_SECRET = "test-session-secret-at-least-32-chars-long";
}

afterEach(() => {
  cleanup();
});
