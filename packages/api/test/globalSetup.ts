import { drizzle } from "@fountain/drizzle";
import { endClient } from "@fountain/drizzle/src/database";
import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { migrate as drizzleMigrate } from "drizzle-orm/postgres-js/migrator";

export default async function () {
  const image = "postgres:15-alpine";
  const postgresContainer = await new PostgreSqlContainer(image).start();

  process.env["DB_HOST"] = postgresContainer.getHost();
  process.env["DB_PORT"] = postgresContainer.getPort().toFixed(0);
  process.env["DB_USER"] = postgresContainer.getUsername();
  process.env["DB_PASSWORD"] = postgresContainer.getPassword();
  process.env["DB_NAME"] = postgresContainer.getDatabase();

  await drizzleMigrate(drizzle(), {
    migrationsFolder: "../drizzle/drizzle/migrations",
  });

  return async () => {
    await endClient();
    await postgresContainer.stop();
  };
}
