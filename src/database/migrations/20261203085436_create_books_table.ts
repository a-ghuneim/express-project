import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("books", (table) => {
    table.increments("id").primary();

    table.text("title").notNullable();

    table.decimal("daily_rent", 10, 2).notNullable();

    table.integer("author_id").notNullable();
    table.integer("category_id").notNullable();

    table
      .foreign("author_id")
      .references("id")
      .inTable("authors")
      .onDelete("NO ACTION");

    table
      .foreign("category_id")
      .references("id")
      .inTable("categories")
      .onDelete("NO ACTION");

    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("books");
}
