import { z } from "zod";

export const contactFields = {
  name: z.string().trim().min(1).max(100),
  phone_number: z.string().trim().min(1).max(32),
  email: z.string().trim().max(254).pipe(z.email()),
};

export const createReaderSchema = z.strictObject(contactFields);
export const updateReaderSchema = createReaderSchema;

export type CreateReaderInput = z.infer<typeof createReaderSchema>;
