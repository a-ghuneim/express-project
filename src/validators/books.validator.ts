import { z } from "zod";
import { databaseIdSchema } from "./common.validator.js";

const dailyRentSchema = z.union([
  z.number().positive().max(99_999_999.99).transform(String),
  z.string().trim(),
]).pipe(z.string().regex(/^\d{1,8}(\.\d{1,2})?$/))
  .refine((value) => Number(value) > 0, "Daily rent must be greater than zero");

export const createBookSchema = z.strictObject({
  title: z.string().trim().min(1).max(255),
  daily_rent: dailyRentSchema,
  author_id: databaseIdSchema,
  category_id: databaseIdSchema,
});

export const updateBookSchema = createBookSchema;

export type CreateBookInput = z.infer<typeof createBookSchema>;
