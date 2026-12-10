import { z } from "zod";

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(254).transform(value => value.toLowerCase().trim()),
  password: z.string().min(8).max(128),
  role: z.enum(["candidate","recruiter"]).default("candidate")
});
export const loginSchema = z.object({
  email: z.string().email().max(254).transform(value => value.toLowerCase().trim()),
  password: z.string().min(8).max(128)
});
