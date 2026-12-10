import { Router } from "express";
import { z } from "zod";
import { Application } from "../models/Application.js";
import { Job } from "../models/Job.js";
import { requireAuth, type AuthRequest } from "../middleware/auth.js";

export const applicationsRouter = Router();
applicationsRouter.use(requireAuth);
applicationsRouter.post("/", async (req: AuthRequest, res, next) => {
  try {
    if (req.user!.role !== "candidate") return res.status(403).json({ error: "Candidate account required" });
    const parsed = z.object({ jobId: z.string().regex(/^[a-f\d]{24}$/i), notes: z.string().max(2000).default("") }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid application details" });
    const job = await Job.findOne({ _id: parsed.data.jobId, isActive: true });
    if (!job) return res.status(404).json({ error: "Job not found or no longer active" });
    const application = await Application.create({ candidateId: req.user!.id, jobId: job._id, notes: parsed.data.notes });
    return res.status(201).json({ id: String(application._id), status: application.status });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) return res.status(409).json({ error: "Already applied to this job" });
    next(error);
  }
});
applicationsRouter.get("/", async (req: AuthRequest, res, next) => {
  try {
    const filter = req.user!.role === "candidate" ? { candidateId: req.user!.id } : { jobId: { $in: await Job.find({ recruiterId: req.user!.id }).distinct("_id") } };
    const results = await Application.find(filter).populate("jobId", "title company location").populate("candidateId", "name email").sort({ createdAt: -1 }).lean();
    return res.json({ results });
  } catch (error) { next(error); }
});
applicationsRouter.patch("/:id", async (req: AuthRequest, res, next) => {
  try {
    if (req.user!.role !== "recruiter") return res.status(403).json({ error: "Recruiter account required" });
    const parsed = z.object({ status: z.enum(["viewed","shortlisted","interview","rejected","selected"]), notes: z.string().max(3000).optional() }).safeParse(req.body);
    if (!parsed.success || !/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ error: "Invalid update" });
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ error: "Application not found" });
    const ownsJob = await Job.exists({ _id: application.jobId, recruiterId: req.user!.id });
    if (!ownsJob) return res.status(403).json({ error: "Only the job owner can update this application" });
    application.status = parsed.data.status;
    if (parsed.data.notes !== undefined) application.notes = parsed.data.notes;
    await application.save();
    return res.json({ id: String(application._id), status: application.status });
  } catch (error) { next(error); }
});
