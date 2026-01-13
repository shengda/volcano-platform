import { drizzle, endClient } from ".";
import { accessListEditors } from "../access-list/controllers/accessListEditors";
import { accessList } from "./schema";
import { migrate as drizzleMigrate } from "drizzle-orm/postgres-js/migrator";

export async function migrate() {
  await drizzleMigrate(drizzle(), { migrationsFolder: "./drizzle/migrations" });
  await addEditorsToAccessList();
}

const addEditorsToAccessList = async () => {
  for (const editor of accessListEditors)
    await drizzle()
      .insert(accessList)
      .values({
        firstName: editor.firstName,
        lastName: editor.lastName,
        email: editor.email,
      })
      .onConflictDoNothing();
};

// if main run cjs
if (require.main === module) {
  (async () => {
    try {
      await migrate();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Migration script failed", error);
    } finally {
      await endClient();
    }
  })();
}
