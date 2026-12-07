import { z } from "zod";

export const phoneNumberSchema = z.string().trim().min(7).max(32)
  .regex(/^\+?[\d(). -]+$/, "Use a valid phone number")
  .refine((value) => {
    const digitCount = value.replace(/\D/g, "").length;
    return digitCount >= 7 && digitCount <= 15;
  }, "Phone number must contain 7 to 15 digits");

export const contactFields = {
  name: z.string().trim().min(1).max(100),
  phone_number: phoneNumberSchema,
  email: z.string().trim().max(254).pipe(z.email()),
};

export const createReaderSchema = z.strictObject(contactFields);
export const updateReaderSchema = createReaderSchema;

export type CreateReaderInput = z.infer<typeof createReaderSchema>;
