import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive().safe(),
});


export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).safe().default(1),
  limit: z.coerce.number().int().min(1).max(100).safe().default(10),
});
