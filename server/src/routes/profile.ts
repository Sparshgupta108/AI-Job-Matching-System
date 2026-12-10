import { Router } from "express";
import { z } from "zod";
import { User } from "../models/User.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";
export const profileRouter = Router();
profileRouter.use(requireAuth);
profileRouter.get("/me", async (req: AuthRequest, res, next) => {
  try {
    const user = await User.findById(req.user!.id).select("name email role skills createdAt").lean();
    if (!user) return res.status(404).json({ error: "Profile not found" });
    return res.json({ id: String(user._id), name: user.name, email: user.email, role: user.role, skills: user.skills });
  } catch (error) { next(error); }
});
profileRouter.put("/skills", async (req: AuthRequest, res, next) => {
  try {
    if (req.user!.role !== "candidate") return res.status(403).json({ error: "Candidate account required" });
    const parsed = z.object({ skills: z.array(z.string().trim().min(1).max(60)).max(100) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid skills list" });
    const skills = [...new Set(parsed.data.skills.map(skill => skill.trim()).filter(Boolean))];
    await User.findByIdAndUpdate(req.user!.id, { skills });
    return res.json({ skills });
  } catch (error) { next(error); }
});
