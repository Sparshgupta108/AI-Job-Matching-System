import type { NextFunction, Request, Response } from "express";
export function notFound(_req: Request, res: Response) { res.status(404).json({ error: "Route not found" }); }
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error && typeof error === "object" && "code" in error && error.code === 11000) {
    return res.status(409).json({ error: "A record with this value already exists" });
  }
  if (error && typeof error === "object" && "code" in error && error.code === "LIMIT_FILE_SIZE") return res.status(413).json({ error: "Uploaded file exceeds the 8 MB limit" });
  if (error && typeof error === "object" && "name" in error && error.name === "ValidationError") {
    return res.status(400).json({ error: "Submitted data did not pass validation" });
  }
  if (process.env.NODE_ENV !== "production") console.error(error);
  return res.status(500).json({ error: process.env.NODE_ENV === "production" ? "Internal server error" : error instanceof Error ? error.message : "Unexpected server error" });
}
