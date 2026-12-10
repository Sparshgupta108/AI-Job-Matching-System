import { z } from "zod";
const emailSchema = z.string().trim().email().max(254).transform(value => value.toLowerCase());
export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema,
  password: z.string().min(8).max(128),
  role: z.enum(["candidate","recruiter"]).default("candidate")
});
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8).max(128)
});
