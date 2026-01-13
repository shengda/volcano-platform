import { drizzle } from "../../database";
import { SlackBotId, slackBots } from "./schema";
import { eq } from "drizzle-orm";

export async function updateSlackAuth(
  slackBotId: SlackBotId,
  botToken: string,
  scopes: string[],
) {
  const [result] = await drizzle()
    .update(slackBots)
    .set({ botToken, scopes })
    .where(eq(slackBots.id, slackBotId))
    .returning();

  if (!result) {
    throw new Error("Error updating slack auth");
  }
}
