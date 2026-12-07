import db from "../config/database.js";
import type { RentalRecord } from "../types/rental-record.js";
import type { CreateRentalRecordInput } from "../validators/rental-records.validator.js";
import { getPaginationDetails } from "./pagination.service.js";
import { requireReference } from "./reference.service.js";

const rentalRecordColumns = [
  "id",
  "book_id",
  "reader_id",
  "staff_id",
  "created_at",
  "updated_at",
  db.raw("to_char(??, 'YYYY-MM-DD') as ??", ["rental_date", "rental_date"]),
  db.raw("to_char(??, 'YYYY-MM-DD') as ??", ["return_date", "return_date"]),
];

export async function getAllRentalRecords(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = await db<RentalRecord>("rental_records")
    .select<RentalRecord[]>(rentalRecordColumns)
    .orderBy("id", "asc")
    .limit(limit)
    .offset(offset);

  const pagination = await getPaginationDetails("rental_records", page, limit);
  return { data, ...pagination };
}

export async function findRentalRecordById(id: number): Promise<RentalRecord | undefined> {
  const rentalRecord = await db<RentalRecord>("rental_records")
    .select<RentalRecord[]>(rentalRecordColumns)
    .where({ id })
    .first();
  return rentalRecord;
}

export async function createRentalRecord(data: CreateRentalRecordInput) {
  await checkRentalRecordReferences(data);

  const [rentalRecord] = await db<RentalRecord>("rental_records")
    .insert(data)
    .returning<RentalRecord[]>(rentalRecordColumns);

  return rentalRecord;
}

export async function updateRentalRecord(id: number, data: CreateRentalRecordInput): Promise<RentalRecord | undefined> {
  await checkRentalRecordReferences(data);

  const [rentalRecord] = await db<RentalRecord>("rental_records")
    .where({ id })
    .update({ ...data, updated_at: db.fn.now() })
    .returning<RentalRecord[]>(rentalRecordColumns);

  return rentalRecord;
}

export async function deleteRentalRecord(id: number): Promise<boolean> {
  const deletedRows = await db("rental_records").where({ id }).del();
  return deletedRows > 0;
}

async function checkRentalRecordReferences(data: CreateRentalRecordInput): Promise<void> {
  await Promise.all([
    requireReference("books", data.book_id, "Book"),
    requireReference("readers", data.reader_id, "Reader"),
    requireReference("staff", data.staff_id, "Staff member"),
  ]);
}
