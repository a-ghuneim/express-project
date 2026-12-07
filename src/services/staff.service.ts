import argon2 from "argon2";
import type { Knex } from "knex";
import db from "../config/database.js";
import { AppError } from "../errors/AppError.js";
import type { Staff } from "../types/staff.js";
import type { CreateStaffInput, UpdateStaffInput } from "../validators/staff.validator.js";
import { getPaginationDetails } from "./pagination.service.js";

const staffColumns: (keyof Staff)[] = [
  "id", "uuid", "name", "email", "phone_number", "username",
  "role", "created_at", "updated_at",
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
  return db("staff").select<Staff[]>(staffColumns).where({ id }).first();
}

export async function createStaff(data: CreateStaffInput, adminId: number): Promise<Staff> {
  const { password, ...profile } = data;
  const passwordHash = await hashPassword(password);

  return db.transaction(async (transaction) => {
    await lockStaff(transaction);
    await requireAdmin(transaction, adminId);
    return insertStaff(transaction, profile, passwordHash);
  });
}

export async function bootstrapAdmin(data: CreateStaffInput): Promise<void> {
  const { password, ...profile } = data;
  const passwordHash = await hashPassword(password);

  await db.transaction(async (transaction) => {
    await lockStaff(transaction);
    const admin = await transaction("staff").where({ role: "admin" }).first("id");
    if (admin) {
      throw new AppError(409, "An administrator already exists");
    }
    await insertStaff(transaction, { ...profile, role: "admin" }, passwordHash);
  });
}

export async function updateStaff(id: number, data: UpdateStaffInput, adminId: number): Promise<Staff> {
  const { password, ...profile } = data;
  const passwordHash = password === undefined ? undefined : await hashPassword(password);

  return db.transaction(async (transaction) => {
    await lockStaff(transaction);
    await requireAdmin(transaction, adminId);
    const staff = await getStaffForChange(transaction, id);

    if (staff.role === "admin" && profile.role !== undefined && profile.role !== "admin") {
      await requireAnotherAdmin(transaction, id);
    }

    const [updatedStaff] = await transaction("staff")
      .where({ id })
      .update({ ...profile, password: passwordHash, updated_at: transaction.fn.now() })
      .returning<Staff[]>(staffColumns);

    return updatedStaff;
  });
}

export async function deleteStaff(id: number, adminId: number): Promise<void> {
  await db.transaction(async (transaction) => {
    await lockStaff(transaction);
    await requireAdmin(transaction, adminId);
    const staff = await getStaffForChange(transaction, id);

    if (staff.role === "admin") {
      await requireAnotherAdmin(transaction, id);
    }

    await transaction("staff").where({ id }).del();
  });
}

function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

async function insertStaff(
  transaction: Knex.Transaction,
  profile: Omit<CreateStaffInput, "password">,
  passwordHash: string,
): Promise<Staff> {
  const [staff] = await transaction("staff")
    .insert({ ...profile, role: profile.role ?? "assistant", password: passwordHash })
    .returning<Staff[]>(staffColumns);

  return staff;
}

async function lockStaff(transaction: Knex.Transaction): Promise<void> {
  await transaction.raw("LOCK TABLE staff IN SHARE ROW EXCLUSIVE MODE");
}

async function requireAdmin(transaction: Knex.Transaction, id: number): Promise<void> {
  const staff = await transaction<Staff>("staff").where({ id }).first("role");
  if (!staff) {
    throw new AppError(401, "Staff account no longer exists");
  }
  if (staff.role !== "admin") {
    throw new AppError(403, "You do not have permission");
  }
}

async function getStaffForChange(transaction: Knex.Transaction, id: number) {
  const staff = await transaction<Staff>("staff").where({ id }).first("role");
  if (!staff) {
    throw new AppError(404, "Staff member not found");
  }
  return staff;
}

async function requireAnotherAdmin(transaction: Knex.Transaction, id: number): Promise<void> {
  const anotherAdmin = await transaction("staff")
    .where({ role: "admin" })
    .whereNot({ id })
    .first("id");

  if (!anotherAdmin) {
    throw new AppError(409, "The last administrator cannot be removed or demoted");
  }
}
