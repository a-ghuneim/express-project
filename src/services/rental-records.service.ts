import db from "../config/database.js";
import type { RentalRecord } from "../types/rental-record.js";
import type { CreateRentalRecordInput } from "../validators/rental-records.validator.js";
import { createCrudService, requireReference } from "./crud.service.js";

export const rentalRecordService = createCrudService<RentalRecord, CreateRentalRecordInput>(
  "rental_records",
  "Rental record",
  [
    "id", "book_id", "reader_id", "staff_id", "created_at", "updated_at",
    db.raw("to_char(??, 'YYYY-MM-DD') as ??", ["rental_date", "rental_date"]),
    db.raw("to_char(??, 'YYYY-MM-DD') as ??", ["return_date", "return_date"]),
  ],
  async (data) => {
    await Promise.all([
      requireReference("books", data.book_id, "Book"),
      requireReference("readers", data.reader_id, "Reader"),
      requireReference("staff", data.staff_id, "Staff member"),
    ]);
  },
);
