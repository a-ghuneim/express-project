import type { Request, Response, NextFunction } from "express";

import { AppError } from "../errors/AppError.js";

interface DatabaseError {
  code?: string;
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  if (typeof err === "object" && err !== null) {
    if ("type" in err && err.type === "entity.parse.failed") {
      res.status(400).json({
        success: false,
        message: "Invalid JSON body",
      });
      return;
    }

    const dbError = err as DatabaseError;

    if (dbError.code === "23503") {
      res.status(409).json({
        success: false,
        message: "This operation conflicts with a record relationship",
      });
      return;
    }

    if (dbError.code === "23505") {
      res.status(409).json({
        success: false,
        message: "A record with this value already exists",
      });
      return;
    }
  }

  console.error("Unexpected error:", err);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
