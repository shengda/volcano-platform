import { config } from "./src/config";
import type { Config } from "drizzle-kit";

export default {
  schema: "./src/database/schema.ts",
  out: "./drizzle/migrations",
  driver: "pg",
  dbCredentials: {
    user: config("database.user"),
    password: config("database.password"),
    host: config("database.host"),
    port: config("database.port"),
    database: config("database.name"),
  },
} satisfies Config;
