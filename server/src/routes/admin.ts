import { Router } from "express";
import { User } from "../models/User.js";
import { Job } from "../models/Job.js";
import { Application } from "../models/Application.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("admin"));
adminRouter.get("/overview", async (_req, res, next) => {
  try {
    const [users, candidates, recruiters, jobs, activeJobs, applications] = await Promise.all([
      User.countDocuments(), User.countDocuments({ role: "candidate" }), User.countDocuments({ role: "recruiter" }),
      Job.countDocuments(), Job.countDocuments({ isActive: true }), Application.countDocuments()
    ]);
    res.json({ users, candidates, recruiters, jobs, activeJobs, applications });
  } catch (error) { next(error); }
});
