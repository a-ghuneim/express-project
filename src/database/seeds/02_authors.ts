
import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  const sourceAuthors = [
    [1, "George Orwell", "Lebanese", "2026-09-02 10:00:00"],
    [2, "J.K. Rowling", "Palestinian", "2026-09-02 10:05:00"],
    [3, "Paulo Coelho", "Syrian", "2026-09-02 10:10:00"],
    [4, "James Clear", "France", "2026-09-02 10:15:00"],
    [5, "Robert C. Martin", "German", "2026-09-02 10:20:00"],
    [6, "Agatha Christie", "American", "2026-09-02 10:25:00"],
    [7, "Yuval Noah Harari", "Sweden", "2026-09-02 10:30:00"],
    [8, "Robert Kiyosaki", "Lebanese", "2026-09-02 10:35:00"],
    [9, "Stephen Hawking", "Jordan", "2026-09-02 10:40:00"],
    [10, "Khaled Hosseini", "Turkiye", "2026-09-02 10:45:00"],
    [11, "Frank Herbert", "Poland", "2026-09-02 10:50:00"],
    [12, "Dale Carnegie", "Dutch", "2026-09-02 10:55:00"],
    [13, "Cal Newport", "Syrian", "2026-09-02 11:00:00"],
    [14, "Fyodor Dostoevsky", "Britich", "2026-09-02 11:05:00"],
    [15, "Morgan Housel", "Armenian", "2026-09-02 11:10:00"],
  ] as const;

  const authors = sourceAuthors.map(
    ([id, name, nationality, date_created]) => ({
      id,
      name,
      nationality,
      created_at: date_created,
      updated_at: date_created,
    })
  );

  await knex("authors")
    .insert(authors)
    .onConflict("id")
    .ignore();

  await knex.raw(`
    SELECT setval(
      pg_get_serial_sequence('authors', 'id'),
      (SELECT MAX(id) FROM authors)
    )
  `);
}
