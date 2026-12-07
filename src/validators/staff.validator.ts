import { z } from "zod";
import { phoneNumberSchema } from "./readers.validator.js";

export const staffRoleSchema = z.enum(["admin", "librarian", "assistant"]);
export const staffEmailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());

export const registerSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  email: staffEmailSchema,
  username: z.string().trim().toLowerCase().min(3).max(50).regex(/^[a-z0-9._-]+$/),
  phone_number: phoneNumberSchema,
  password: z.string().min(12).max(128),
});

export const createStaffSchema = registerSchema.extend({
  role: staffRoleSchema.optional(),
});

export const updateStaffSchema = createStaffSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "Provide at least one staff field to update",
);

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
