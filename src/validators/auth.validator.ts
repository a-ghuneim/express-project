
import { z } from "zod";

export const registerSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),

  email: z.email().trim().toLowerCase(),

  username: z.string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(50)
    .regex(/^[a-z0-9._-]+$/),

  phone_number: z.string().trim().min(7).max(20),

  password: z.string().min(12).max(128),
});

export type RegisterInput = z.infer<typeof registerSchema>;


export const loginSchema = z.strictObject({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;

