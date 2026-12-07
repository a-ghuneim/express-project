import { z } from "zod";
import { staffEmailSchema } from "./staff.validator.js";

export { registerSchema } from "./staff.validator.js";

export const loginSchema = z.strictObject({
  email: staffEmailSchema,
  password: z.string().min(1).max(1024),
});

export type LoginInput = z.infer<typeof loginSchema>;
