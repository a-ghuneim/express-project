import db from "../config/database.js";
import type { Author } from "../types/author.js";
import type { CreateAuthorInput } from "../validators/authors.validator.js";
import { getPaginationDetails } from "./pagination.service.js";

export async function getAllAuthors(page: number, limit: number) {
  const offset = (page - 1) * limit;
  const data = await db<Author>("authors")
    .select<Author[]>("*")
    .orderBy("id", "asc")
    .limit(limit)
    .offset(offset);

  const pagination = await getPaginationDetails("authors", page, limit);
  return { data, ...pagination };
}

export async function findAuthorById(id: number): Promise<Author | undefined> {
  const author = await db<Author>("authors")
    .where({ id })
    .first();
  return author;
}

export async function createAuthor(data: CreateAuthorInput) {
  const [author] = await db<Author>("authors")
    .insert(data)
    .returning<Author[]>("*");

  return author;
}

export async function updateAuthor(id: number, data: CreateAuthorInput): Promise<Author | undefined> {
  const [author] = await db<Author>("authors")
    .where({ id })
    .update({ ...data, updated_at: db.fn.now() })
    .returning<Author[]>("*");

  return author;
}

export async function deleteAuthor(id: number): Promise<boolean> {
  const deletedRows = await db("authors").where({ id }).del();
  return deletedRows > 0;
}
