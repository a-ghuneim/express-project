import type { Knex } from "knex";
import db from "../config/database.js";
import { AppError } from "../errors/AppError.js";

export function createCrudService<Row extends { id: number }, Input extends object>(
  table: string,
  entity: string,
  columns: (string | Knex.Raw)[] = ["*"],
  validateReferences?: (data: Input) => Promise<void>,
) {
  return {
    async list(page: number, limit: number) {
      const [data, count] = await Promise.all([
        db(table)
          .select<Row[]>(columns)
          .orderBy("id", "asc")
          .limit(limit)
          .offset((page - 1) * limit),
        db(table).count<{ total: string }[]>("id as total").first(),
      ]);

      const total = Number(count?.total ?? 0);
      return { data, total, page, totalPages: Math.ceil(total / limit) };
    },

    async findById(id: number): Promise<Row | undefined> {
      const [record] = await db(table).select(columns).where({ id }).limit(1) as Row[];
      return record;
    },

    async create(data: Input): Promise<Row> {
      await validateReferences?.(data);
      const [record] = await db(table).insert(data).returning(columns) as Row[];
      return record;
    },

    async update(id: number, data: Input): Promise<Row> {
      await validateReferences?.(data);
      const [record] = await db(table)
        .where({ id })
        .update({ ...data, updated_at: db.fn.now() })
        .returning(columns) as Row[];

      if (!record) throw new AppError(404, `${entity} not found`);
      return record;
    },

    async remove(id: number): Promise<void> {
      const deleted = await db(table).where({ id }).del();
      if (!deleted) throw new AppError(404, `${entity} not found`);
    },
  };
}

export async function requireReference(
  table: string,
  id: number,
  entity: string,
): Promise<void> {
  const record = await db(table).select("id").where({ id }).first();
  if (!record) throw new AppError(404, `${entity} not found`);
}
