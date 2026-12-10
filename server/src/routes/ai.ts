import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole, type AuthRequest } from "../middleware/auth.js";
import { Job } from "../models/Job.js";
import { env } from "../config/env.js";

export const aiRouter = Router();
aiRouter.use(requireAuth, requireRole("candidate"));
aiRouter.post("/match", async (req: AuthRequest, res, next) => {
  try {
    const parsed = z.object({
      resumeText: z.string().trim().min(30).max(30000),
      locationPreference: z.string().trim().max(100).default(""),
      topK: z.number().int().min(1).max(20).default(10)
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Provide resume text (30–30,000 characters) and valid preferences." });
    const jobs = await Job.find({ isActive: true, source: { $ne: "demo" } })
      .select("title company location description skills workMode employmentType source")
      .sort({ createdAt: -1 }).limit(100).lean();
    if (!jobs.length) return res.json({ results: [], notice: "No recruiter or integrated-source jobs are currently available." });
    const response = await fetch(`${env.AI_SERVICE_URL}/api/v1/matching/rank`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(env.AI_SERVICE_API_KEY ? { "x-ai-service-key": env.AI_SERVICE_API_KEY } : {}) },
      body: JSON.stringify({ resume_text: parsed.data.resumeText, jobs, top_k: parsed.data.topK, location_preference: parsed.data.locationPreference }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) {
      console.error("AI service returned", response.status);
      return res.status(502).json({ error: "Matching service is temporarily unavailable." });
    }
    return res.json(await response.json());
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) return res.status(504).json({ error: "Matching request timed out. Please try again." });
    next(error);
  }
});
