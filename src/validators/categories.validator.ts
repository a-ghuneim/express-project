import { z } from "zod";

export const createCategorySchema = z.strictObject({
  name: z.string().trim().min(1).max(100),

  other_name: z.string().trim().max(100).nullable().optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;


export const updateCategorySchema = createCategorySchema;

export type UpdateCategoryInput =
  z.infer<typeof updateCategorySchema>;

