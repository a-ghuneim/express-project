import type { Request, Response } from "express";
import type { z } from "zod";
import { AppError } from "../errors/AppError.js";
import type { createCrudService } from "../services/crud.service.js";
import type { paginationSchema } from "../validators/common.validator.js";

type Pagination = z.infer<typeof paginationSchema>;

export function createCrudController<Row extends { id: number }, Input extends object>(
  service: ReturnType<typeof createCrudService<Row, Input>>,
  entity: string,
) {
  return {
    async list(_req: Request, res: Response): Promise<void> {
      const { page, limit } = res.locals.validatedQuery as Pagination;
      res.status(200).json(await service.list(page, limit));
    },

    async getById(req: Request, res: Response): Promise<void> {
      const record = await service.findById(Number(req.params.id));
      if (!record) throw new AppError(404, `${entity} not found`);
      res.status(200).json(record);
    },

    async store(req: Request<{}, unknown, Input>, res: Response): Promise<void> {
      res.status(201).json(await service.create(req.body));
    },

    async put(req: Request<{ id: string }, unknown, Input>, res: Response): Promise<void> {
      res.status(200).json(await service.update(Number(req.params.id), req.body));
    },

    async destroy(req: Request, res: Response): Promise<void> {
      await service.remove(Number(req.params.id));
      res.status(204).send();
    },
  };
}
