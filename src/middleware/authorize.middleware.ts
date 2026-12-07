import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import type { Staff } from "../types/staff.js";

export function authorize(...allowedRoles: Staff["role"][]) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const staff = res.locals.staff as Staff | undefined;
    if (!staff) {
      throw new AppError(401, "Authentication required");
    }

    if (!allowedRoles.includes(staff.role)) {
      throw new AppError(403, "You do not have permission");
    }

    next();
  };
}
