import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import {
  getAllRentalRecords,
  findRentalRecordById,
  createRentalRecord,
  updateRentalRecord,
  deleteRentalRecord,
} from "../services/rental-records.service.js";
import type { CreateRentalRecordInput } from "../validators/rental-records.validator.js";
import type { Pagination } from "../validators/common.validator.js";

export async function getRentalRecords(_req: Request, res: Response): Promise<void> {
  const { page, limit } = res.locals.validatedQuery as Pagination;
  const result = await getAllRentalRecords(page, limit);
  res.status(200).json(result);
}

export async function getRentalRecordById(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const rentalRecord = await findRentalRecordById(id);

  if (!rentalRecord) {
    throw new AppError(404, "Rental record not found");
  }

  res.status(200).json(rentalRecord);
}

export async function storeRentalRecord(
  req: Request<{}, unknown, CreateRentalRecordInput>,
  res: Response,
): Promise<void> {
  const rentalRecord = await createRentalRecord(req.body);
  res.status(201).json(rentalRecord);
}

export async function putRentalRecord(
  req: Request<{ id: string }, unknown, CreateRentalRecordInput>,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);
  const rentalRecord = await updateRentalRecord(id, req.body);

  if (!rentalRecord) {
    throw new AppError(404, "Rental record not found");
  }

  res.status(200).json(rentalRecord);
}

export async function destroyRentalRecord(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const deleted = await deleteRentalRecord(id);

  if (!deleted) {
    throw new AppError(404, "Rental record not found");
  }

  res.status(204).send();
}
