import { z } from "zod";

export const createAuthorSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  nationality: z.string().trim().max(100).nullable().default(null),
});

export const updateAuthorSchema = createAuthorSchema;

export type CreateAuthorInput = z.infer<typeof createAuthorSchema>;
