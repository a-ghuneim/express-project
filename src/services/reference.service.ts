import db from "../config/database.js";
import { AppError } from "../errors/AppError.js";

export async function requireReference(table: string, id: number, entity: string): Promise<void> {
  const record = await db(table).select("id").where({ id }).first();

  if (!record) {
    throw new AppError(404, `${entity} not found`);
  }
}
