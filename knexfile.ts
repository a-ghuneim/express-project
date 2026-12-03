import type { Knex } from "knex";
import { dbConfig } from "./src/config/database.js";

const config: Knex.Config = {
  ...dbConfig,

  migrations: {
    directory: "./src/database/migrations",
    extension: "ts",
    loadExtensions: [".ts"],
  },

  seeds: {
    directory: "./src/database/seeds",
    extension: "ts",
    loadExtensions: [".ts"],
  },
};

export default config;
