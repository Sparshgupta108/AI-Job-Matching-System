import { Router } from "express";
import { z } from "zod";
import { Job } from "../models/Job.js";
import { requireAuth, requireRole, type AuthRequest } from "../middleware/auth.js";

export const jobsRouter = Router();
const jobInput = z.object({
  title: z.string().trim().min(2).max(180), company: z.string().trim().min(2).max(180),
  location: z.string().trim().max(120).default("Remote"),
  workMode: z.enum(["remote","hybrid","onsite"]).default("onsite"),
  employmentType: z.enum(["full-time","part-time","internship","contract"]).default("full-time"),
  description: z.string().trim().min(20).max(20000),
  skills: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
  applyUrl: z.string().url().max(1000).or(z.literal("")).default("")
});
jobsRouter.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const filter: Record<string, unknown> = { isActive: true, $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] };
    if (typeof req.query.q === "string" && req.query.q.trim()) filter.$text = { $search: req.query.q.trim().slice(0, 100) };
    if (typeof req.query.location === "string" && req.query.location.trim()) filter.location = { $regex: req.query.location.trim().slice(0, 80), $options: "i" };
    if (typeof req.query.workMode === "string" && ["remote","hybrid","onsite"].includes(req.query.workMode)) filter.workMode = req.query.workMode;
    const [items,total] = await Promise.all([
      Job.find(filter).select("-__v").sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
      Job.countDocuments(filter)
    ]);
    return res.json({ results: items, pagination: { page, limit, total, pages: Math.ceil(total/limit) } });
  } catch (error) { next(error); }
});
jobsRouter.post("/", requireAuth, requireRole("recruiter"), async (req: AuthRequest, res, next) => {
  try {
    const parsed = jobInput.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid job details", details: parsed.error.flatten() });
    const job = await Job.create({ ...parsed.data, recruiterId: req.user!.id, source: "recruiter" });
    return res.status(201).json({ id: String(job._id), message: "Job published" });
  } catch (error) { next(error); }
});
jobsRouter.get("/mine", requireAuth, requireRole("recruiter"), async (req: AuthRequest, res, next) => {
  try {
    const results = await Job.find({ recruiterId: req.user!.id }).sort({ createdAt: -1 }).lean();
    return res.json({ results });
  } catch (error) { next(error); }
});
