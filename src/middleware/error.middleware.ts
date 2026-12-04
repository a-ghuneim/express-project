import type { Request, Response, NextFunction } from "express";

import { AppError } from "../errors/AppError.js";

interface DatabaseError {
  code?: string;
  constraint?: string;
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  if (typeof err === "object" && err !== null) {
    const dbError = err as DatabaseError;

    if (dbError.code === "23503") {
      res.status(409).json({
        success: false,
        message: "This record is referenced by another record",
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
