import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("staff", (table) => {
    table.increments("id").primary();

    table
      .uuid("uuid")
      .notNullable()
      .unique()
      .defaultTo(knex.raw("gen_random_uuid()"));

    table.text("name").notNullable();

    table.text("email").notNullable().unique();

    table.text("phone_number").notNullable();

    table.text("username").notNullable().unique();

    table.text("password").notNullable();

    table
      .text("role")
      .notNullable()
      .defaultTo("assistant")
      .checkIn(["admin", "librarian", "assistant"]);

    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("staff");
}
