import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("readers", (table) => {
    table.increments("id").primary();

    table.text("name").notNullable();

    table.text("phone_number").notNullable();

    table.text("email").notNullable();

    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("readers");
}
