import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { accessTokenAlgorithm, accessTokenLifetime, getJwtSecret } from "../config/auth.js";
import db from "../config/database.js";
import { AppError } from "../errors/AppError.js";
import type { Staff } from "../types/staff.js";
import type { LoginInput } from "../validators/auth.validator.js";

interface StaffLoginRecord {
  id: number;
  name: string;
  email: string;
  username: string;
  role: Staff["role"];
  password: string;
}

export async function loginStaff(data: LoginInput) {
  const secret = getJwtSecret();
  const staff = await db<StaffLoginRecord>("staff")
    .select("id", "name", "email", "username", "role", "password")
    .where("email", data.email)
    .first();

  if (!staff || !(await argon2.verify(staff.password, data.password))) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ staffId: staff.id }, secret, {
    expiresIn: accessTokenLifetime,
    algorithm: accessTokenAlgorithm,
  });

  return {
    token,
    staff: {
      id: staff.id,
      name: staff.name,
      email: staff.email,
      username: staff.username,
      role: staff.role,
    },
  };
}
