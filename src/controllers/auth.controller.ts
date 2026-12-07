import type { Request, Response } from "express";
import { accessCookieName, accessCookieOptions, accessTokenLifetime } from "../config/auth.js";
import { loginStaff } from "../services/auth.service.js";
import { createStaff } from "../services/staff.service.js";
import type { Staff } from "../types/staff.js";
import type { LoginInput } from "../validators/auth.validator.js";
import type { CreateStaffInput } from "../validators/staff.validator.js";

export async function register(req: Request<{}, unknown, CreateStaffInput>, res: Response): Promise<void> {
  const admin = res.locals.staff as Staff;
  const { updated_at, ...staff } = await createStaff({ ...req.body, role: "assistant" }, admin.id);

  res.status(201).json({
    message: "Staff registered successfully",
    data: staff,
  });
}

export async function login(req: Request<{}, unknown, LoginInput>, res: Response): Promise<void> {
  const result = await loginStaff(req.body);

  res.cookie(accessCookieName, result.token, {
    ...accessCookieOptions(),
    maxAge: accessTokenLifetime * 1000,
  });

  res.status(200).json({
    message: "Login successful",
    data: result.staff,
  });
}

export function me(_req: Request, res: Response): void {
  res.status(200).json({ data: res.locals.staff });
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie(accessCookieName, accessCookieOptions());
  res.status(200).json({ message: "Logged out successfully" });
}
