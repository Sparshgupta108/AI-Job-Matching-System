import { Schema, model } from "mongoose";
const applicationSchema = new Schema({
  candidateId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
  status: { type: String, enum: ["applied","viewed","shortlisted","interview","rejected","selected"], default: "applied" },
  notes: { type: String, maxlength: 3000, default: "" }
}, { timestamps: true, versionKey: false });
applicationSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
export const Application = model("Application", applicationSchema);
