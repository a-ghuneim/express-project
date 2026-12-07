import db from "../config/database.js";
import type { Reader } from "../types/reader.js";
import type { CreateReaderInput } from "../validators/readers.validator.js";
import { getPaginationDetails } from "./pagination.service.js";

export async function getAllReaders(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = await db<Reader>("readers")
    .select<Reader[]>("*")
    .orderBy("id", "asc")
    .limit(limit)
    .offset(offset);

  const pagination = await getPaginationDetails("readers", page, limit);
  return { data, ...pagination };
}

export async function findReaderById(id: number): Promise<Reader | undefined> {
  const reader = await db<Reader>("readers")
    .where({ id })
    .first();
  return reader;
}

export async function createReader(data: CreateReaderInput) {
  const [reader] = await db<Reader>("readers")
    .insert(data)
    .returning<Reader[]>("*");

  return reader;
}

export async function updateReader(id: number, data: CreateReaderInput): Promise<Reader | undefined> {
  const [reader] = await db<Reader>("readers")
    .where({ id })
    .update({ ...data, updated_at: db.fn.now() })
    .returning<Reader[]>("*");

  return reader;
}

export async function deleteReader(id: number): Promise<boolean> {
  const deletedRows = await db("readers").where({ id }).del();
  return deletedRows > 0;
}
