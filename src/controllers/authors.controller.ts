import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import {
  getAllAuthors,
  findAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
} from "../services/authors.service.js";
import type { CreateAuthorInput } from "../validators/authors.validator.js";
import type { Pagination } from "../validators/common.validator.js";

export async function getAuthors(_req: Request, res: Response): Promise<void> {
  const { page, limit } = res.locals.validatedQuery as Pagination;
  const result = await getAllAuthors(page, limit);
  res.status(200).json(result);
}

export async function getAuthorById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const author = await findAuthorById(id);

  if (!author) {
    throw new AppError(404, "Author not found");
  }

  res.status(200).json(author);
}

export async function storeAuthor(
  req: Request<{}, unknown, CreateAuthorInput>,
  res: Response,
): Promise<void> {
  const author = await createAuthor(req.body);
  res.status(201).json(author);
}

export async function putAuthor(
  req: Request<{ id: string }, unknown, CreateAuthorInput>,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);
  const author = await updateAuthor(id, req.body);

  if (!author) {
    throw new AppError(404, "Author not found");
  }

  res.status(200).json(author);
}

export async function destroyAuthor(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const deleted = await deleteAuthor(id);

  if (!deleted) {
    throw new AppError(404, "Author not found");
  }

  res.status(204).send();
}
