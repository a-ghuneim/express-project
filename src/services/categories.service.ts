import db from "../config/database.js";
import type { Category } from "../types/category.js";
import type { CreateCategoryInput, UpdateCategoryInput } from "../validators/categories.validator.js";
import { getPaginationDetails } from "./pagination.service.js";

export async function getAllCategories(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = await db<Category>("categories")
    .select<Category[]>("*")
    .orderBy("id", "asc")
    .limit(limit)
    .offset(offset);

  const pagination = await getPaginationDetails("categories", page, limit);
  return { data, ...pagination };
}

export async function findCategoryById(id: number): Promise<Category | undefined> {
  const category = await db<Category>("categories")
    .where({ id })
    .first();
  return category;
}

export async function createCategory(data: CreateCategoryInput) {
  const [category] = await db<Category>("categories")
    .insert({ name: data.name, other_name: data.other_name ?? null })
    .returning<Category[]>("*");

  return category;
}

export async function updateCategory(id: number, data: UpdateCategoryInput): Promise<Category | undefined> {
  const [category] = await db<Category>("categories")
    .where({ id })
    .update({ name: data.name, other_name: data.other_name ?? null, updated_at: db.fn.now() })
    .returning<Category[]>("*");

  return category;
}

export async function deleteCategory(id: number): Promise<boolean> {
  const deletedRows = await db("categories").where({ id }).del();
  return deletedRows > 0;
}
