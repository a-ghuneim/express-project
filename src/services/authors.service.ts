
import type { Author } from "../types/author.js";
import type { CreateAuthorInput } from "../validators/authors.validator.js";
import { createCrudService } from "./crud.service.js";

export const authorService = createCrudService<Author, CreateAuthorInput>(
  "authors",
  "Author",
);

export const { list: getAllAuthors, findById: findAuthorById } = authorService;
