import type { Knex } from "knex";
import argon2 from "argon2";

export async function seed(knex: Knex): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Demo staff seeding is disabled in production");
  }

  const password = process.env.SEED_STAFF_PASSWORD;

  if (!password || password.length < 16) {
    throw new Error("SEED_STAFF_PASSWORD must contain at least 16 characters");
  }

  const sourceStaff = [
    {
      id: 1,
      uuid: "550e8400-e29b-41d4-a716-446655440001",
      name: "Bilal Hassan",
      email: "bilal@example.com",
      phone_number: "+96171000101",
      username: "bilal.admin",
      role: "admin",
      created_at: "2026-09-01 08:00:00",
    },
    {
      id: 2,
      uuid: "550e8400-e29b-41d4-a716-446655440002",
      name: "Rami Khalil",
      email: "rami@example.com",
      phone_number: "+96171000102",
      username: "rami.librarian",
      role: "librarian",
      created_at: "2026-09-01 08:30:00",
    },
    {
      id: 3,
      uuid: "550e8400-e29b-41d4-a716-446655440003",
      name: "Diana Saleh",
      email: "diana@example.com",
      phone_number: "+96171000103",
      username: "diana.librarian",
      role: "librarian",
      created_at: "2026-09-01 09:00:00",
    },
    {
      id: 4,
      uuid: "550e8400-e29b-41d4-a716-446655440004",
      name: "Hadi Mansour",
      email: "hadi@example.com",
      phone_number: "+96171000104",
      username: "hadi.assistant",
      role: "assistant",
      created_at: "2026-09-02 08:00:00",
    },
    {
      id: 5,
      uuid: "550e8400-e29b-41d4-a716-446655440005",
      name: "Reem Nasser",
      email: "reem@example.com",
      phone_number: "+96171000105",
      username: "reem.assistant",
      role: "assistant",
      created_at: "2026-09-02 09:00:00",
    },
  ] as const;

  const staff = await Promise.all(
    sourceStaff.map(async (member) => ({
      ...member,
      password: await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
      }),
      updated_at: member.created_at,
    })),
  );

  await knex("staff").insert(staff).onConflict("id").ignore();

  await knex.raw(`
    SELECT setval(
      pg_get_serial_sequence('staff', 'id'),
      (SELECT MAX(id) FROM staff)
    )
  `);
}
