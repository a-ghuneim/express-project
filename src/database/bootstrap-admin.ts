import db from "../config/database.js";
import { AppError } from "../errors/AppError.js";
import { bootstrapAdmin } from "../services/staff.service.js";
import { registerSchema } from "../validators/staff.validator.js";

async function run(): Promise<void> {
  try {
    const result = registerSchema.safeParse({
      name: process.env.BOOTSTRAP_ADMIN_NAME,
      email: process.env.BOOTSTRAP_ADMIN_EMAIL,
      username: process.env.BOOTSTRAP_ADMIN_USERNAME,
      phone_number: process.env.BOOTSTRAP_ADMIN_PHONE,
      password: process.env.BOOTSTRAP_ADMIN_PASSWORD,
    });

    if (!result.success) {
      const fields = Object.keys(result.error.flatten().fieldErrors).join(", ");
      throw new AppError(400, `Invalid bootstrap fields: ${fields}`);
    }

    await bootstrapAdmin(result.data);
    console.log("Initial administrator created.");
  } catch (error) {
    console.error(error instanceof AppError ? error.message : "Unable to create the initial administrator.");
    process.exitCode = 1;
  } finally {
    await db.destroy();
  }
}

void run();
