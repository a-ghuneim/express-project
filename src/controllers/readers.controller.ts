import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import {
  getAllReaders,
  findReaderById,
  createReader,
  updateReader,
  deleteReader,
} from "../services/readers.service.js";
import type { CreateReaderInput } from "../validators/readers.validator.js";
import type { Pagination } from "../validators/common.validator.js";

export async function getReaders(_req: Request, res: Response): Promise<void> {
  const { page, limit } = res.locals.validatedQuery as Pagination;
  const result = await getAllReaders(page, limit);
  res.status(200).json(result);
}

export async function getReaderById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const reader = await findReaderById(id);

  if (!reader) {
    throw new AppError(404, "Reader not found");
  }

  res.status(200).json(reader);
}

export async function storeReader(
  req: Request<{}, unknown, CreateReaderInput>,
  res: Response,
): Promise<void> {
  const reader = await createReader(req.body);
  res.status(201).json(reader);
}

export async function putReader(
  req: Request<{ id: string }, unknown, CreateReaderInput>,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);
  const reader = await updateReader(id, req.body);

  if (!reader) {
    throw new AppError(404, "Reader not found");
  }

  res.status(200).json(reader);
}

export async function destroyReader(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const deleted = await deleteReader(id);

  if (!deleted) {
    throw new AppError(404, "Reader not found");
  }

  res.status(204).send();
}
