import "dotenv/config";
import type { CookieOptions } from "express";

export const accessCookieName = "access_token";
export const accessTokenLifetime = 15 * 60;
export const accessTokenAlgorithm = "HS256";

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret?.trim() || (process.env.NODE_ENV === "production" && secret.length < 32)) {
    throw new Error("JWT_SECRET is missing or too short for production");
  }

  return secret;
}

export function accessCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}
