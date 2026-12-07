
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import db from "../config/database.js";

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.access_token;

  if (typeof token !== "string" || !token) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  let staffId: number;

  try {
    const decoded = jwt.verify(token, jwtSecret, {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded === "string" ||
      typeof decoded.staffId !== "number" ||
      !Number.isSafeInteger(decoded.staffId) ||
      decoded.staffId <= 0
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
      return;
    }

    staffId = decoded.staffId;
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.NotBeforeError
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token",
      });
      return;
    }

    throw error;
  }

  const staff = await db("staff")
    .select("id")
    .where("id", staffId)
    .first();

  if (!staff) {
    res.status(401).json({
      success: false,
      message: "Staff account no longer exists",
    });
    return;
  }

  res.locals.staffId = staff.id;

  next();
}
