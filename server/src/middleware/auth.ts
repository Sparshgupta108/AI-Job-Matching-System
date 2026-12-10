import type { NextFunction, Request, Response } from "express";
import { User } from "../models/User.js";
import { verifyAccessToken } from "../utils/tokens.js";

export interface AuthRequest extends Request { user?: { id: string; role: string } }
export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const header = req.header("authorization");
    if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "Authentication required" });
    const payload = verifyAccessToken(header.slice(7));
    const user = await User.findById(payload.sub).select("_id role isActive").lean();
    if (!user || !user.isActive) return res.status(401).json({ error: "Session is no longer valid" });
    req.user = { id: String(user._id), role: user.role };
    next();
  } catch { res.status(401).json({ error: "Invalid or expired access token" }); }
}
export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: "Insufficient permissions" });
    next();
  };
}
