import { describe, expect, it } from "vitest";
import { loginSchema, registrationSchema } from "./validation.js";

describe("auth input validation", () => {
  it("normalizes email and defaults new accounts to candidate", () => {
    const parsed = registrationSchema.parse({ name: " Sparsh ", email: " USER@EXAMPLE.COM ", password: "securepass123" });
    expect(parsed.email).toBe("user@example.com");
    expect(parsed.name).toBe("Sparsh");
    expect(parsed.role).toBe("candidate");
  });
  it("rejects weak passwords and privileged self-registration", () => {
    expect(registrationSchema.safeParse({ name: "Test User", email: "test@example.com", password: "short", role: "admin" }).success).toBe(false);
  });
  it("rejects invalid login email", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "securepass123" }).success).toBe(false);
  });
});
