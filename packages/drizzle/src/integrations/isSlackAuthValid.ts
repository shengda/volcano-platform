import { UserId } from "../database/schema";
import { getSlackAuthByUserId } from "./database/getSlackAuth";
import { slackWebClient } from "./slackWebClient";

/**
 * Verifies that the slack auth is valid, throwing an error if it is not
 */
export async function isSlackAuthValid(userId: UserId) {
  try {
    const slackAuthInfo = await getSlackAuthByUserId(userId);
    if (!slackAuthInfo) {
      throw new Error("Slack auth not found in database");
    }

    const botToken = slackAuthInfo.botToken;

    const authResult = await slackWebClient.auth.test({
      token: botToken,
    });

    if (!authResult.ok) {
      throw new Error("Bot token is invalid");
    }

    const conversationResult = await slackWebClient.conversations.open({
      token: botToken,
      users: slackAuthInfo.slackUserId,
    });

    if (!conversationResult.ok) {
      throw new Error("Failed to open conversation with user");
    }
  } catch (error) {
    return false;
  }

  return true;
}
