
import type { Request, Response } from "express";
import type { z } from "zod";
import {
  authorService,
  getAllAuthors,
  findAuthorById,
} from "../services/authors.service.js";
import type { paginationSchema } from "../validators/common.validator.js";
import { createCrudController } from "./crud.controller.js";

export const {
  store: storeAuthor,
  put: putAuthor,
  destroy: destroyAuthor,
} = createCrudController(authorService, "Author");


type Pagination = z.infer<typeof paginationSchema>;

export async function getAuthors(
  req: Request,
  res: Response
): Promise<void> {
  const { page, limit } =
    res.locals.validatedQuery as Pagination;

  const result = await getAllAuthors(page, limit);

  res.status(200).json(result);
}


export async function getAuthorById(
  req: Request,
  res: Response
): Promise<void> {
  const id = Number(req.params.id);

  const author = await findAuthorById(id);

  if (!author) {
    res.status(404).json({
      success: false,
      message: "Author not found",
    });
    return;
  }

  res.status(200).json(author);
}
