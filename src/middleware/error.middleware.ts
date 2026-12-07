import type { Request, Response, NextFunction } from "express";

import { AppError } from "../errors/AppError.js";

export function errorHandler(
  err: unknown,
  _req: Request,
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

    const code = "code" in err ? err.code : undefined;

    if (code === "23503") {
      res.status(409).json({
        success: false,
        message: "This operation conflicts with a record relationship",
      });
      return;
    }

    if (code === "23505") {
      res.status(409).json({
        success: false,
        message: "A record with this value already exists",
      });
      return;
    }
  }

  console.error("Unexpected request error");

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
