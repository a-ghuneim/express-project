import argon2 from "argon2";
import db from "../config/database.js";
import { AppError } from "../errors/AppError.js";
import type { Staff } from "../types/staff.js";
import { provisionAssistantSchema, updateStaffSchema } from "../validators/staff.validator.js";
import { createCrudService } from "./crud.service.js";

const staffColumns: (keyof Staff)[] = [
  "id", "uuid", "name", "email", "phone_number", "username",
  "role", "created_at", "updated_at",
];

const staffService = createCrudService<Staff, Pick<Staff, "name" | "email" | "phone_number" | "username">>(
  "staff",
  "Staff member",
  staffColumns,
);

export const {
  list: getAllStaff,
  findById: findStaffById,
  remove: deleteStaff,
} = staffService;

export async function updateStaff(id: number, input: unknown): Promise<Staff> {
  const result = updateStaffSchema.safeParse(input);
  if (!result.success) throw new AppError(400, "Invalid staff profile");

  return staffService.update(id, result.data);
}

export async function provisionAssistant(input: unknown): Promise<Staff> {
  const result = provisionAssistantSchema.safeParse(input);
  if (!result.success) throw new AppError(400, "Invalid assistant account details");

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
