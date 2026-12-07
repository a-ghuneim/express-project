
import type { Request, Response, NextFunction } from "express";
import db from "../config/database.js";

type StaffRole = "admin" | "librarian" | "assistant";

export function authorize(...allowedRoles: StaffRole[]) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const staffId = res.locals.staffId as number | undefined;

    if (!staffId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const staff = await db("staff")
      .select("role")
      .where("id", staffId)
      .first();

    if (!staff) {
      res.status(401).json({
        success: false,
        message: "Staff account not found",
      });
      return;
    }

    if (!allowedRoles.includes(staff.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission",
      });
      return;
    }

    next();
  };
}
