import { Schema, model } from "mongoose";

const jobSchema = new Schema({
  recruiterId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  company: { type: String, required: true, trim: true, maxlength: 180 },
  location: { type: String, default: "Remote", maxlength: 120 },
  workMode: { type: String, enum: ["remote","hybrid","onsite"], default: "onsite" },
  employmentType: { type: String, enum: ["full-time","part-time","internship","contract"], default: "full-time" },
  description: { type: String, required: true, maxlength: 20000 },
  skills: { type: [String], default: [] },
  applyUrl: { type: String, default: "" },
  source: { type: String, enum: ["recruiter","adzuna","jsearch","remotive","demo"], default: "recruiter" },
  sourceId: { type: String, default: "" },
  isActive: { type: Boolean, default: true },
  expiresAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });
jobSchema.index({ title: "text", company: "text", description: "text", skills: "text" });
jobSchema.index({ source: 1, sourceId: 1 }, { unique: true, partialFilterExpression: { sourceId: { $gt: "" } } });
export const Job = model("Job", jobSchema);
