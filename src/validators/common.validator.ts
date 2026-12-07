import { z } from "zod";

const MAX_DATABASE_ID = 2_147_483_647;

export const databaseIdSchema = z.number().int().positive().max(MAX_DATABASE_ID);

export const idParamSchema = z.object({
  id: z.coerce.number().pipe(databaseIdSchema),
});
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).safe().default(1),
  limit: z.coerce.number().int().min(1).max(100).safe().default(10),
});

export type Pagination = z.infer<typeof paginationSchema>;
