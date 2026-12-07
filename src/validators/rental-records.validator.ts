import { z } from "zod";
import { databaseIdSchema } from "./common.validator.js";

const rentalDateSchema = z.iso.date().refine(
  (date) => !date.startsWith("0000-"),
  "Year must be at least 0001",
);

export const createRentalRecordSchema = z.strictObject({
  rental_date: rentalDateSchema,
  return_date: rentalDateSchema,
  book_id: databaseIdSchema,
  reader_id: databaseIdSchema,
  staff_id: databaseIdSchema,
}).refine((data) => data.return_date >= data.rental_date, {
  path: ["return_date"],
  message: "Return date must be on or after the rental date",
});

export const updateRentalRecordSchema = createRentalRecordSchema;

export type CreateRentalRecordInput = z.infer<typeof createRentalRecordSchema>;
