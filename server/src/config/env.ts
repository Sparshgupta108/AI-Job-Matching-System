import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development","test","production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1),
  ACCESS_TOKEN_SECRET: z.string().min(32),
  REFRESH_TOKEN_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL: z.string().default("15m"),
  REFRESH_TOKEN_DAYS: z.coerce.number().int().positive().max(90).default(7),
  CLIENT_ORIGIN: z.string().url(),
  COOKIE_SECURE: z.enum(["true","false"]).default("false")
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const fields = parsed.error.issues.map(issue => issue.path.join(".")).join(", ");
  throw new Error(`Invalid server environment. Check: ${fields}`);
}
if (parsed.data.NODE_ENV === "production" && parsed.data.COOKIE_SECURE !== "true") {
  throw new Error("COOKIE_SECURE must be true in production (HTTPS required).");
}
if (parsed.data.ACCESS_TOKEN_SECRET === parsed.data.REFRESH_TOKEN_SECRET) {
  throw new Error("Access and refresh token secrets must be different.");
}
export const env = parsed.data;
