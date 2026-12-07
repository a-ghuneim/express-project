import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { createStaff, deleteStaff, findStaffById, getAllStaff, updateStaff } from "../services/staff.service.js";
import type { Staff } from "../types/staff.js";
import type { Pagination } from "../validators/common.validator.js";
import type { CreateStaffInput, UpdateStaffInput } from "../validators/staff.validator.js";

export async function getStaff(_req: Request, res: Response): Promise<void> {
  const { page, limit } = res.locals.validatedQuery as Pagination;
  const result = await getAllStaff(page, limit);
  res.json(result);
}

export async function getStaffById(req: Request, res: Response): Promise<void> {
  const staff = await findStaffById(Number(req.params.id));
  if (!staff) {
    throw new AppError(404, "Staff member not found");
  }

  res.json(staff);
}

export async function storeStaff(req: Request<{}, unknown, CreateStaffInput>, res: Response): Promise<void> {
  const admin = res.locals.staff as Staff;
  const staff = await createStaff(req.body, admin.id);
  res.status(201).json(staff);
}

export async function putStaff(req: Request<{ id: string }, unknown, UpdateStaffInput>, res: Response): Promise<void> {
  const admin = res.locals.staff as Staff;
  const staff = await updateStaff(Number(req.params.id), req.body, admin.id);
  res.json(staff);
}

export async function destroyStaff(req: Request, res: Response): Promise<void> {
  const admin = res.locals.staff as Staff;
  await deleteStaff(Number(req.params.id), admin.id);
  res.status(204).send();
}
