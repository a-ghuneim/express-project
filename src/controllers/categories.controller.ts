import type { Request, Response } from "express";
import {
  getAllCategories,
  findCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/categories.service.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/categories.validator.js";

export async function getCategories(
  req: Request,
  res: Response,
): Promise<void> {
  const page = req.query.page === undefined ? 1 : Number(req.query.page);

  const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    res.status(400).json({
      message: "Invalid page or limit",
    });
    return;
  }

  const result = await getAllCategories(page, limit);

  res.status(200).json(result);
}

export async function getCategoryById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({
      message: "Invalid category ID",
    });
    return;
  }

  const category = await findCategoryById(id);

  if (!category) {
    res.status(404).json({
      message: "Category not found",
    });
    return;
  }

  res.status(200).json(category);
}

export async function storeCategory(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = createCategorySchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  const category = await createCategory(validation.data);

  res.status(201).json(category);
}

export async function putCategory(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({
      message: "Invalid category ID",
    });
    return;
  }

  const validation = updateCategorySchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  const category = await updateCategory(id, validation.data);

  if (!category) {
    res.status(404).json({
      message: "Category not found",
    });
    return;
  }

  res.status(200).json(category);
}

export async function destroyCategory(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({
      success: false,
      message: "Invalid category ID",
    });
    return;
  }

  const deleted = await deleteCategory(id);

  if (!deleted) {
    res.status(404).json({
      success: false,
      message: "Category not found",
    });
    return;
  }

  res.status(204).send();
}
