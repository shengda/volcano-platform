import { drizzle } from "../../database";
import { getSlackBotByWorkspaceId } from "./getSlackBotByWorkspaceId";
import { slackUsers, slackBots, SlackBotId } from "./schema";

type SlackBotInsert = typeof slackBots.$inferInsert;
type SlackUserInsert = Omit<typeof slackUsers.$inferInsert, "botId">;

export async function insertSlackAuth(
  slackBotInfo: SlackBotInsert,
  slackUserInfo: SlackUserInsert,
) {
  let slackBotId: SlackBotId;
  // first check if another user has already added the bot to their workspace
  const existingBot = await getSlackBotByWorkspaceId(
    slackBotInfo.slackWorkspaceId,
  );
  if (existingBot) {
    slackBotId = existingBot.id;
  } else {
    // TODO: combine both inserts into one transaction

    // insert new bot token
    const [botResult] = await drizzle()
      .insert(slackBots)
      .values(slackBotInfo)
      .returning();
    if (!botResult) {
      throw new Error("Error inserting slack bot");
    }
    slackBotId = botResult.id;
  }

  const [userResult] = await drizzle()
    .insert(slackUsers)
    .values({
      ...slackUserInfo,
      botId: slackBotId,
    })
    .returning();

  if (!userResult) {
    throw new Error("Error inserting slack auth");
  }
}
