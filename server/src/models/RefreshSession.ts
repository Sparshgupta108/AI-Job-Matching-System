import { Schema, model } from "mongoose";
const refreshSessionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  tokenHash: { type: String, required: true, unique: true, select: false },
  expiresAt: { type: Date, required: true, expires: 0 },
  revokedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });
refreshSessionSchema.index({ userId: 1, revokedAt: 1 });
export const RefreshSession = model("RefreshSession", refreshSessionSchema);
