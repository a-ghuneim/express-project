import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  const sourceCategories = [
    [1, "Fiction", "خيال", "2026-09-01 09:00:00"],
    [2, "Science Fiction", "خيال علمي", "2026-09-01 09:05:00"],
    [3, "Self Development", "تطوير الذات", "2026-09-01 09:10:00"],
    [4, "Technology", "تكنولوجيا", "2026-09-01 09:15:00"],
    [5, "Mystery", "غموض", "2026-09-01 09:20:00"],
    [6, "History", "تاريخ", "2026-09-01 09:25:00"],
    [7, "Finance", "مال وأعمال", "2026-09-01 09:30:00"],
    [8, "Philosophy", "فلسفة", "2026-09-01 09:35:00"],
  ] as const;

  const categories = sourceCategories.map(
    ([id, name, other_name, created_at]) => ({
      id,
      name,
      other_name,
      created_at,
      updated_at: created_at,
    }),
  );

  await knex("categories").insert(categories).onConflict("id").ignore();

  await knex.raw(`
    SELECT setval(
      pg_get_serial_sequence('categories', 'id'),
      (SELECT MAX(id) FROM categories)
    )
  `);
}
