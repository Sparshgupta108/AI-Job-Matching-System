import { describe, expect, it } from "vitest";
import { registrationSchema, loginSchema } from "../utils/validation.js";

describe("registration and login schemas", () => {
  it("normalizes email and assigns the candidate role by default", () => {
    expect(registrationSchema.parse({name:"Sparsh",email:"SPARSH@EXAMPLE.COM",password:"strong-pass-123"})).toMatchObject({email:"sparsh@example.com",role:"candidate"});
  });
  it("does not allow public admin registration", () => {
    expect(registrationSchema.safeParse({name:"Admin",email:"a@example.com",password:"strong-pass-123",role:"admin"}).success).toBe(false);
  });
  it("rejects malformed credentials", () => {
    expect(loginSchema.safeParse({email:"broken",password:"12345678"}).success).toBe(false);
  });
});
