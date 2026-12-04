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

import type { z } from "zod";
import type { paginationSchema } from "../validators/common.validator.js";

type Pagination = z.infer<typeof paginationSchema>;

export async function getCategories(
  req: Request,
  res: Response,
): Promise<void> {
  const { page, limit } = res.locals.validatedQuery as Pagination;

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
  const category = await createCategory(req.body);

  res.status(201).json(category);
}

export async function putCategory(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({
      success: false,
      message: "Invalid category ID",
    });
    return;
  }

  const category = await updateCategory(id, req.body);

  if (!category) {
    res.status(404).json({
      success: false,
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
