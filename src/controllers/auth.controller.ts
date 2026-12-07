
import type { Request, Response } from "express";
import { registerStaff, loginStaff, getCurrentStaff } from "../services/auth.service.js";
import type { RegisterInput, LoginInput } from "../validators/auth.validator.js";
import { AppError } from "../errors/AppError.js";

export async function register(
  req: Request,
  res: Response
): Promise<void> {
  const data = req.body as RegisterInput;

  const staff = await registerStaff(data);

  res.status(201).json({
    message: "Staff registered successfully",
    data: staff,
  });
}


export async function login(
  req: Request,
  res: Response
): Promise<void> {
  const data = req.body as LoginInput;

  const result = await loginStaff(data);

  res.cookie("access_token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 1000,
  });

  res.status(200).json({
    message: "Login successful",
    data: result.staff,
  });
}


export async function me(
  req: Request,
  res: Response
): Promise<void> {
  const staffId = res.locals.staffId as number;

  const staff = await getCurrentStaff(staffId);

  if (!staff) {
    throw new AppError(401, "Staff account no longer exists");
  }

  res.status(200).json({
    data: staff,
  });
}


export function logout(
  req: Request,
  res: Response
): void {
  res.clearCookie("access_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  res.status(200).json({
    message: "Logged out successfully",
  });
}
