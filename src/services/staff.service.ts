import argon2 from "argon2";
import db from "../config/database.js";
import { AppError } from "../errors/AppError.js";
import type { Staff } from "../types/staff.js";
import { provisionAssistantSchema, updateStaffSchema } from "../validators/staff.validator.js";
import { getPaginationDetails } from "./pagination.service.js";

const staffColumns: (keyof Staff)[] = [
  "id",
  "uuid",
  "name",
  "email",
  "phone_number",
  "username",
  "role",
  "created_at",
  "updated_at",
];

export async function getAllStaff(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = await db("staff")
    .select<Staff[]>(staffColumns)
    .orderBy("id", "asc")
    .limit(limit)
    .offset(offset);

  const pagination = await getPaginationDetails("staff", page, limit);
  return { data, ...pagination };
}

export async function findStaffById(id: number): Promise<Staff | undefined> {
  const staff = await db("staff").select<Staff[]>(staffColumns).where({ id }).first();
  return staff;
}

export async function updateStaff(id: number, input: unknown): Promise<Staff> {
  const result = updateStaffSchema.safeParse(input);
  if (!result.success) {
    throw new AppError(400, "Invalid staff profile");
  }

  const [staff] = await db("staff")
    .where({ id })
    .update({ ...result.data, updated_at: db.fn.now() })
    .returning<Staff[]>(staffColumns);

  if (!staff) {
    throw new AppError(404, "Staff member not found");
  }

  return staff;
}

export async function provisionAssistant(input: unknown): Promise<Staff> {
  const result = provisionAssistantSchema.safeParse(input);
  if (!result.success) {
    throw new AppError(400, "Invalid assistant account details");
  }

  const { password, ...profile } = result.data;
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  const [staff] = await db("staff")
    .insert({ ...profile, password: passwordHash, role: "assistant" })
    .returning<Staff[]>(staffColumns);

  return staff;
}

export async function deleteStaff(id: number): Promise<void> {
  const deletedRows = await db("staff").where({ id }).del();

  if (!deletedRows) {
    throw new AppError(404, "Staff member not found");
  }
}
