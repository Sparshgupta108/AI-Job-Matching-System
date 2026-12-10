import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signAccessToken(userId: string, role: string): string {
  return jwt.sign({ role }, env.ACCESS_TOKEN_SECRET, { subject: userId, expiresIn: env.ACCESS_TOKEN_TTL as jwt.SignOptions["expiresIn"] });
}
export function signRefreshToken(userId: string): string {
  return jwt.sign({ type: "refresh" }, env.REFRESH_TOKEN_SECRET, { subject: userId, expiresIn: `${env.REFRESH_TOKEN_DAYS}d` });
}
export function verifyAccessToken(token: string): jwt.JwtPayload {
  const decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET);
  if (typeof decoded === "string" || !decoded.sub || typeof decoded.role !== "string") throw new Error("Invalid access token");
  return decoded;
}
export function verifyRefreshToken(token: string): jwt.JwtPayload {
  const decoded = jwt.verify(token, env.REFRESH_TOKEN_SECRET);
  if (typeof decoded === "string" || !decoded.sub || decoded.type !== "refresh") throw new Error("Invalid refresh token");
  return decoded;
}
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
