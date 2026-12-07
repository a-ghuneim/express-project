import type { Book } from "../types/book.js";
import type { CreateBookInput } from "../validators/books.validator.js";
import { createCrudService, requireReference } from "./crud.service.js";

export const bookService = createCrudService<Book, CreateBookInput>(
  "books",
  "Book",
  ["*"],
  async (data) => {
    await Promise.all([
      requireReference("authors", data.author_id, "Author"),
      requireReference("categories", data.category_id, "Category"),
    ]);
  },
);
