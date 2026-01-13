import { drizzle } from "../../database";
import { slackBots } from "./schema";
import { eq } from "drizzle-orm";

export async function getSlackBotByWorkspaceId(workspaceId: string) {
  const result = await drizzle()
    .select({ id: slackBots.id })
    .from(slackBots)
    .where(eq(slackBots.slackWorkspaceId, workspaceId))
    .limit(1);

  return result?.[0];
}
