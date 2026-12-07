import argon2 from "argon2";
import db from "../config/database.js";
import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator.js";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError.js";

export async function registerStaff(data: RegisterInput) {
  const passwordHash = await argon2.hash(data.password, {
    type: argon2.argon2id,
  });

  const [staff] = await db("staff")
    .insert({
      name: data.name,
      email: data.email,
      username: data.username,
      phone_number: data.phone_number,
      password: passwordHash,
      role: "assistant",
    })
    .returning([
      "id",
      "uuid",
      "name",
      "email",
      "username",
      "phone_number",
      "role",
      "created_at",
    ]);

  return staff;
}

interface StaffLoginRecord {
  id: number;
  name: string;
  email: string;
  username: string;
  role: string;
  password: string;
}

export async function loginStaff(data: LoginInput) {
  const staff = await db<StaffLoginRecord>("staff")
    .select("id", "name", "email", "username", "role", "password")
    .where("email", data.email)
    .first();

  if (!staff) {
    throw new AppError(401, "Invalid email or password");
  }

  const passwordMatches = await argon2.verify(staff.password, data.password);

  if (!passwordMatches) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign({ staffId: staff.id }, jwtSecret, {
    expiresIn: 900,
    algorithm: "HS256",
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


export async function getCurrentStaff(staffId: number) {
  const staff = await db("staff")
    .select(
      "id",
      "uuid",
      "name",
      "email",
      "username",
      "phone_number",
      "role",
      "created_at",
      "updated_at"
    )
    .where("id", staffId)
    .first();

  return staff;
}
