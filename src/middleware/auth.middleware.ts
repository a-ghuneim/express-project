import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { accessCookieName, accessTokenAlgorithm, getJwtSecret } from "../config/auth.js";
import { AppError } from "../errors/AppError.js";
import { findStaffById } from "../services/staff.service.js";
import { databaseIdSchema } from "../validators/common.validator.js";

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token: unknown = req.cookies?.[accessCookieName];
  if (typeof token !== "string" || !token) {
    throw new AppError(401, "Authentication required");
  }

  const secret = getJwtSecret();
  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, secret, { algorithms: [accessTokenAlgorithm] });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError(401, "Invalid or expired authentication token");
    }
    throw error;
  }

  if (typeof decoded === "string" || typeof decoded.exp !== "number" || !Number.isFinite(decoded.exp)) {
    throw new AppError(401, "Invalid authentication token");
  }

  const staffId = databaseIdSchema.safeParse(decoded.staffId);
  if (!staffId.success) {
    throw new AppError(401, "Invalid authentication token");
  }

  const staff = await findStaffById(staffId.data);
  if (!staff) {
    throw new AppError(401, "Staff account no longer exists");
  }

  res.locals.staff = staff;
  next();
}
