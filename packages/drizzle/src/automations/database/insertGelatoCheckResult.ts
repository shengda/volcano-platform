import { drizzle } from "../../database";
import { gelatoCheckResults } from "./schema";

export const insertGelatoCheckResult = async (
  gelatoCheckResult: typeof gelatoCheckResults.$inferInsert,
) => {
  const [result] = await drizzle()
    .insert(gelatoCheckResults)
    .values(gelatoCheckResult)
    .returning();
  if (!result) {
    throw new Error("Error inserting gelato check result");
  }
  return result.id;
};
