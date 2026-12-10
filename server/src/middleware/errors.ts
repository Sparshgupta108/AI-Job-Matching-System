import type { NextFunction, Request, Response } from "express";
export function notFound(_req: Request, res: Response) { res.status(404).json({ error: "Route not found" }); }
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  const message = error instanceof Error ? error.message : "Unexpected server error";
  if (process.env.NODE_ENV !== "production") console.error(error);
  res.status(500).json({ error: process.env.NODE_ENV === "production" ? "Internal server error" : message });
}
