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
  COOKIE_SECURE: z.enum(["true","false"]).default("false"),
  AI_SERVICE_URL: z.string().url().default("http://ai-service:8100"),
  AI_SERVICE_API_KEY: z.string().default("")
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const fields = parsed.error.issues.map(issue => issue.path.join(".")).join(", ");
  throw new Error(`Invalid server environment. Check: ${fields}`);
}
if (parsed.data.NODE_ENV === "production" && parsed.data.COOKIE_SECURE !== "true") {
  throw new Error("COOKIE_SECURE must be true in production (HTTPS required).");
}
if (parsed.data.NODE_ENV === "production" && !parsed.data.AI_SERVICE_API_KEY) throw new Error("AI_SERVICE_API_KEY is required in production.");
if (parsed.data.ACCESS_TOKEN_SECRET === parsed.data.REFRESH_TOKEN_SECRET) {
  throw new Error("Access and refresh token secrets must be different.");
}
export const env = parsed.data;
