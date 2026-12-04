import db from "../config/database.js";
import type { Category } from "../types/category.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../validators/categories.validator.js";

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
  id: number,
): Promise<Category | undefined> {
  const category = await db<Category>("categories").where("id", id).first();

  return category;
}

export async function createCategory(data: CreateCategoryInput) {
  const [category] = await db("categories")
    .insert({
      name: data.name,
      other_name: data.other_name ?? null,
    })
    .returning("*");

  return category;
}

export async function updateCategory(id: number, data: UpdateCategoryInput) {
  const [category] = await db("categories")
    .where({ id })
    .update({
      name: data.name,
      other_name: data.other_name ?? null,
      updated_at: db.fn.now(),
    })
    .returning("*");

  return category;
}


export async function deleteCategory(
  id: number
): Promise<boolean> {
  const deletedRows = await db("categories")
    .where({ id })
    .del();

  return deletedRows > 0;
}
