
import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  const sourceBooks = [
    [1, "1984", 1.50, 1, 2, "2026-09-03 09:00:00"],
    [2, "Animal Farm", 1.00, 1, 1, "2026-09-03 09:05:00"],
    [3, "Harry Potter and the Philosophers Stone", 2.00, 2, 1, "2026-09-03 09:10:00"],
    [4, "Harry Potter and the Chamber of Secrets", 2.00, 2, 1, "2026-09-03 09:15:00"],
    [5, "The Alchemist", 1.50, 3, 1, "2026-09-03 09:20:00"],
    [6, "Atomic Habits", 2.50, 4, 3, "2026-09-03 09:25:00"],
    [7, "Clean Code", 3.00, 5, 4, "2026-09-03 09:30:00"],
    [8, "Clean Architecture", 3.50, 5, 4, "2026-09-03 09:35:00"],
    [9, "Murder on the Orient Express", 1.75, 6, 5, "2026-09-03 09:40:00"],
    [10, "Death on the Nile", 1.75, 6, 5, "2026-09-03 09:45:00"],
    [11, "Sapiens", 2.50, 7, 6, "2026-09-03 09:50:00"],
    [12, "Homo Deus", 2.50, 7, 8, "2026-09-03 09:55:00"],
    [13, "Rich Dad Poor Dad", 2.00, 8, 7, "2026-09-03 10:00:00"],
    [14, "Cashflow Quadrant", 2.25, 8, 7, "2026-09-03 10:05:00"],
    [15, "A Brief History of Time", 2.00, 9, 6, "2026-09-03 10:10:00"],
    [16, "The Kite Runner", 1.75, 10, 1, "2026-09-03 10:15:00"],
    [17, "A Thousand Splendid Suns", 2.00, 10, 1, "2026-09-03 10:20:00"],
    [18, "Dune", 2.50, 11, 2, "2026-09-03 10:25:00"],
    [19, "Dune Messiah", 2.25, 11, 2, "2026-09-03 10:30:00"],
    [20, "How to Win Friends and Influence People", 2.00, 12, 3, "2026-09-03 10:35:00"],
    [21, "Deep Work", 2.50, 13, 3, "2026-09-03 10:40:00"],
    [22, "Digital Minimalism", 2.00, 13, 3, "2026-09-03 10:45:00"],
    [23, "Crime and Punishment", 1.50, 14, 1, "2026-09-03 10:50:00"],
    [24, "The Brothers Karamazov", 2.00, 14, 8, "2026-09-03 10:55:00"],
    [25, "The Psychology of Money", 2.50, 15, 7, "2026-09-03 11:00:00"],
  ] as const;

  const books = sourceBooks.map(
    ([id, title, daily_rent, author_id, category_id, date_created]) => ({
      id,
      title,
      daily_rent,
      author_id,
      category_id,
      created_at: date_created,
      updated_at: date_created,
    })
  );

  await knex("books")
    .insert(books)
    .onConflict("id")
    .ignore();

  await knex.raw(`
    SELECT setval(
      pg_get_serial_sequence('books', 'id'),
      (SELECT MAX(id) FROM books)
    )
  `);
}
