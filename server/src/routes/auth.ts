import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { env } from "../config/env.js";
import { hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens.js";

export const authRouter = Router();
const credentials = z.object({ email: z.string().email().max(254).transform(v => v.toLowerCase().trim()), password: z.string().min(8).max(128) });
const registration = credentials.extend({ name: z.string().trim().min(2).max(120), role: z.enum(["candidate","recruiter"]).default("candidate") });
const cookieOptions = {
  httpOnly: true, secure: env.COOKIE_SECURE === "true", sameSite: "strict" as const,
  path: "/api/v1/auth", maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
};
async function setSession(res: import("express").Response, user: { _id: unknown; role: string; save: () => Promise<unknown>; refreshTokenHash?: string; refreshTokenExpiresAt?: Date }) {
  const refresh = signRefreshToken(String(user._id));
  const access = signAccessToken(String(user._id), user.role);
  user.refreshTokenHash = hashToken(refresh);
  user.refreshTokenExpiresAt = new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86400000);
  await user.save();
  res.cookie("talentiq_refresh", refresh, cookieOptions);
  return { accessToken: access, tokenType: "Bearer", expiresIn: env.ACCESS_TOKEN_TTL };
}
function clearSession(res: import("express").Response) {
  res.clearCookie("talentiq_refresh", { ...cookieOptions, maxAge: undefined });
}
authRouter.post("/register", async (req, res, next) => {
  try {
    const parsed = registration.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid registration details", details: parsed.error.flatten() });
    const { name, email, password, role } = parsed.data;
    const existing = await User.exists({ email });
    if (existing) return res.status(409).json({ error: "Email is already registered" });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role });
    const session = await setSession(res, user);
    return res.status(201).json({ ...session, user: { id: String(user._id), name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});
authRouter.post("/login", async (req, res, next) => {
  try {
    const parsed = credentials.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid email or password" });
    const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash");
    if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ error: "Incorrect email or password" });
    const session = setSession(res, user);
    return res.json({ ...session, user: { id: String(user._id), name: user.name, email: user.email, role: user.role } });
  } catch (error) { next(error); }
});
authRouter.post("/refresh", async (req, res) => {
  try {
    const token = req.cookies?.talentiq_refresh as string | undefined;
    if (!token) return res.status(401).json({ error: "Refresh session required" });
    const payload = verifyRefreshToken(token);
    const user = await User.findById(payload.sub).select("+refreshTokenHash +refreshTokenExpiresAt");
    if (!user || !user.isActive || !user.refreshTokenHash || !user.refreshTokenExpiresAt ||
        user.refreshTokenExpiresAt.getTime() < Date.now() ||
        hashToken(token) !== user.refreshTokenHash) {
      clearSession(res);
      return res.status(401).json({ error: "Refresh session expired or revoked" });
    }
    const nextRefresh = signRefreshToken(String(user._id));
    user.refreshTokenHash = hashToken(nextRefresh);
    user.refreshTokenExpiresAt = new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86400000);
    await user.save();
    res.cookie("talentiq_refresh", nextRefresh, cookieOptions);
    return res.json({ accessToken: signAccessToken(String(user._id), user.role), tokenType: "Bearer", expiresIn: env.ACCESS_TOKEN_TTL });
  } catch {
    clearSession(res);
    return res.status(401).json({ error: "Invalid refresh session" });
  }
});
authRouter.post("/logout", async (req, res, next) => {
  try {
    const token = req.cookies?.talentiq_refresh as string | undefined;
    if (token) {
      try {
        const payload = verifyRefreshToken(token);
        await User.findByIdAndUpdate(payload.sub, { $unset: { refreshTokenHash: 1, refreshTokenExpiresAt: 1 } });
      } catch { /* Expired token: still clear the browser cookie. */ }
    }
    clearSession(res);
    return res.status(204).end();
  } catch (error) { next(error); }
});
