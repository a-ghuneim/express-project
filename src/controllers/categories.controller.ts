import type { Request, Response } from "express";
import {
  getAllCategories,
  findCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/categories.service.js";
import type { CreateCategoryInput, UpdateCategoryInput } from "../validators/categories.validator.js";
import type { Pagination } from "../validators/common.validator.js";

export async function getCategories(_req: Request, res: Response): Promise<void> {
  const { page, limit } = res.locals.validatedQuery as Pagination;
  const result = await getAllCategories(page, limit);
  res.status(200).json(result);
}

export async function getCategoryById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const category = await findCategoryById(id);

  if (!category) {
    res.status(404).json({ message: "Category not found" });
    return;
  }

  res.status(200).json(category);
}

export async function storeCategory(
  req: Request<{}, unknown, CreateCategoryInput>,
  res: Response,
): Promise<void> {
  const category = await createCategory(req.body);
  res.status(201).json(category);
}

export async function putCategory(
  req: Request<{ id: string }, unknown, UpdateCategoryInput>,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);
  const category = await updateCategory(id, req.body);

  if (!category) {
    res.status(404).json({ success: false, message: "Category not found" });
    return;
  }

  res.status(200).json(category);
}

export async function destroyCategory(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const deleted = await deleteCategory(id);

  if (!deleted) {
    res.status(404).json({ success: false, message: "Category not found" });
    return;
  }

  res.status(204).send();
}
