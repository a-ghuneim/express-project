import db from "../config/database.js";

export async function getPaginationDetails(table: string, page: number, limit: number) {
  const count = await db(table).count("id as total").first();
  const total = Number(count?.total ?? 0);
  const totalPages = Math.ceil(total / limit);

  return { total, page, totalPages };
}
