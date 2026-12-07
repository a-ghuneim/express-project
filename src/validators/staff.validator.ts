import { z } from "zod";
import { contactFields } from "./readers.validator.js";

export const updateStaffSchema = z.strictObject({
  ...contactFields,
  username: z.string().trim().min(1).max(100),
});

export const provisionAssistantSchema = updateStaffSchema.extend({
  password: z.string().min(12).max(128),
});
