import "dotenv/config";
import knex, { type Knex } from "knex";

export const dbConfig: Knex.Config = {
  client: "pg",

  connection: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  },

  pool: {
    min: 0,
    max: 5,
  },
};

const db = knex(dbConfig);

export default db;
