import db from "../config/database.js";
import type { Book } from "../types/book.js";
import type { CreateBookInput } from "../validators/books.validator.js";
import { getPaginationDetails } from "./pagination.service.js";
import { requireReference } from "./reference.service.js";

export async function getAllBooks(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = await db<Book>("books")
    .select<Book[]>("*")
    .orderBy("id", "asc")
    .limit(limit)
    .offset(offset);

  const pagination = await getPaginationDetails("books", page, limit);
  return { data, ...pagination };
}

export async function findBookById(id: number): Promise<Book | undefined> {
  const book = await db<Book>("books")
    .where({ id })
    .first();
  return book;
}

export async function createBook(data: CreateBookInput) {
  await checkBookReferences(data);

  const [book] = await db<Book>("books")
    .insert(data)
    .returning<Book[]>("*");

  return book;
}

export async function updateBook(id: number, data: CreateBookInput): Promise<Book | undefined> {
  await checkBookReferences(data);

  const [book] = await db<Book>("books")
    .where({ id })
    .update({ ...data, updated_at: db.fn.now() })
    .returning<Book[]>("*");

  return book;
}

export async function deleteBook(id: number): Promise<boolean> {
  const deletedRows = await db("books").where({ id }).del();
  return deletedRows > 0;
}

async function checkBookReferences(data: CreateBookInput): Promise<void> {
  await Promise.all([
    requireReference("authors", data.author_id, "Author"),
    requireReference("categories", data.category_id, "Category"),
  ]);
}
