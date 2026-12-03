import db from "../config/database.js";
import type { Category } from "../types/category.js";

export async function getAllCategories(page: number, limit: number) {
  const offset = (page - 1) * limit;

  const categories = await db("categories")
    .select("*")
    .orderBy("id", "asc")
    .limit(limit)
    .offset(offset);

  const result = await db("categories").count("id as total").first();

  const total = Number(result?.total ?? 0);

  return {
    data: categories,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}


export async function findCategoryById(
  id: number
): Promise<Category | undefined> {
  const category = await db<Category>("categories")
    .where("id", id)
    .first();

  return category;
}

