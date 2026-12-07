import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

const protectedMethods = ["POST", "PUT", "PATCH", "DELETE"];

export function protectCsrf(req: Request, _res: Response, next: NextFunction): void {
  if (!protectedMethods.includes(req.method)) {
    next();
    return;
  }

  if (req.get("X-CSRF-Protection") !== "1") {
    throw new AppError(403, "X-CSRF-Protection header is required");
  }

  const origin = req.get("Origin");
  const referer = req.get("Referer");
  const trustedOrigins = (process.env.CSRF_TRUSTED_ORIGINS ?? "")
    .split(",")
    .map((value) => value.trim());

  if (origin !== undefined || referer !== undefined) {
    const requestOrigin = origin ?? URL.parse(referer ?? "")?.origin;
    if (!requestOrigin || !trustedOrigins.includes(requestOrigin) || requestOrigin === "null") {
      throw new AppError(403, "Request origin is not trusted");
    }
  }

  next();
}
