
import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  const sourceReaders = [
    [1, "Ahmad Khalil", "+96170000001", "ahmad.khalil@example.com", "2026-09-05 10:00:00"],
    [2, "Sara Hassan", "+96171000002", "sara.hassan@example.com", "2026-09-05 11:00:00"],
    [3, "Omar Mansour", "+96176000003", "omar.mansour@example.com", "2026-09-06 12:00:00"],
    [4, "Nour Hamdan", "+96178000004", "nour.hamdan@example.com", "2026-09-07 09:00:00"],
    [5, "Ali Mahmoud", "+96181000005", "ali.mahmoud@example.com", "2026-09-08 10:30:00"],
    [6, "Lina Ibrahim", "+96170000006", "lina.ibrahim@example.com", "2026-09-09 14:00:00"],
    [7, "Mohammad Saleh", "+96171000007", "mohammad.saleh@example.com", "2026-09-10 11:30:00"],
    [8, "Maya Nasser", "+96176000008", "maya.nasser@example.com", "2026-09-11 15:00:00"],
    [9, "Karim Farhat", "+96178000009", "karim.farhat@example.com", "2026-09-12 12:30:00"],
    [10, "Rana Youssef", "+96181000010", "rana.youssef@example.com", "2026-09-13 10:00:00"],
    [11, "Hassan Abbas", "+96170000011", "hassan.abbas@example.com", "2026-09-14 09:30:00"],
    [12, "Leen Saad", "+96171000012", "leen.saad@example.com", "2026-09-15 13:00:00"],
    [13, "Tarek Zain", "+96176000013", "tarek.zain@example.com", "2026-09-16 14:30:00"],
    [14, "Hala Awad", "+96178000014", "hala.awad@example.com", "2026-09-17 16:00:00"],
    [15, "Yara Amin", "+96181000015", "yara.amin@example.com", "2026-09-18 10:00:00"],
  ] as const;

  const readers = sourceReaders.map(
    ([id, name, phone_number, email, date_created]) => ({
      id,
      name,
      phone_number,
      email,
      created_at: date_created,
      updated_at: date_created,
    })
  );

  await knex("readers")
    .insert(readers)
    .onConflict("id")
    .ignore();

  await knex.raw(`
    SELECT setval(
      pg_get_serial_sequence('readers', 'id'),
      (SELECT MAX(id) FROM readers)
    )
  `);
}
