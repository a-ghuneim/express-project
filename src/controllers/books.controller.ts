import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import {
  getAllBooks,
  findBookById,
  createBook,
  updateBook,
  deleteBook,
} from "../services/books.service.js";
import type { CreateBookInput } from "../validators/books.validator.js";
import type { Pagination } from "../validators/common.validator.js";

export async function getBooks(_req: Request, res: Response): Promise<void> {
  const { page, limit } = res.locals.validatedQuery as Pagination;
  const result = await getAllBooks(page, limit);
  res.status(200).json(result);
}

export async function getBookById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const book = await findBookById(id);

  if (!book) {
    throw new AppError(404, "Book not found");
  }

  res.status(200).json(book);
}

export async function storeBook(
  req: Request<{}, unknown, CreateBookInput>,
  res: Response,
): Promise<void> {
  const book = await createBook(req.body);
  res.status(201).json(book);
}

export async function putBook(
  req: Request<{ id: string }, unknown, CreateBookInput>,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);
  const book = await updateBook(id, req.body);

  if (!book) {
    throw new AppError(404, "Book not found");
  }

  res.status(200).json(book);
}

export async function destroyBook(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const deleted = await deleteBook(id);

  if (!deleted) {
    throw new AppError(404, "Book not found");
  }

  res.status(204).send();
}
