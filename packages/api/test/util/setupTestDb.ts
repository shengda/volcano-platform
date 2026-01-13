import { drizzle } from "@fountain/drizzle/src/database";
import { createClient, setClient } from "@fountain/drizzle/src/database/client";
import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { migrate as drizzleMigrate } from "drizzle-orm/postgres-js/migrator";

export const setupTestDb = async () => {
  const image = "postgres:15-alpine";
  const postgresContainer = await new PostgreSqlContainer(image).start();

  setClient(
    createClient({
      host: postgresContainer.getHost(),
      port: postgresContainer.getPort(),
      user: postgresContainer.getUsername(),
      password: postgresContainer.getPassword(),
      database: postgresContainer.getDatabase(),
    }),
  );

  await drizzleMigrate(drizzle(), {
    migrationsFolder: "../drizzle/drizzle/migrations",
  });

  return postgresContainer;
};
