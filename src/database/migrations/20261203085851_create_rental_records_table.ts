import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("rental_records", (table) => {
    table.increments("id").primary();

    table.date("rental_date").notNullable();
    table.date("return_date").notNullable();

    table.integer("book_id").notNullable();
    table.integer("reader_id").notNullable();
    table.integer("staff_id").notNullable();

    table
      .foreign("book_id")
      .references("id")
      .inTable("books")
      .onDelete("NO ACTION");

    table
      .foreign("reader_id")
      .references("id")
      .inTable("readers")
      .onDelete("NO ACTION");

    table
      .foreign("staff_id")
      .references("id")
      .inTable("staff")
      .onDelete("NO ACTION");

    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("rental_records");
}
