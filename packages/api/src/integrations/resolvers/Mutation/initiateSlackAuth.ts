import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { config } from "@fountain/drizzle/src/config";
import { getSlackAuthByUserId } from "@fountain/drizzle/src/integrations/database/getSlackAuth";
import { insertSlackAuth } from "@fountain/drizzle/src/integrations/database/insertSlackAuth";
import { updateSlackAuth } from "@fountain/drizzle/src/integrations/database/updateSlackAuth";
import { isSlackAuthValid } from "@fountain/drizzle/src/integrations/isSlackAuthValid";
import { slackWebClient } from "@fountain/drizzle/src/integrations/slackWebClient";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";

export const initiateSlackAuth: NonNullable<
  MutationResolvers["initiateSlackAuth"]
> = async (_parent, { code }, { authInfo }) => {
  if (authInfo?.user === undefined) throw new Error("Unauthorized");

  // first check if the user is already authenticated with Slack
  const existingAuth = await getSlackAuthByUserId(authInfo.user.id);
  if (existingAuth) {
    if (await isSlackAuthValid(authInfo.user.id)) {
      return "success";
    }
  }

  try {
    const result = await slackWebClient.oauth.v2.access({
      client_id: requireNotNullish(config("slack.clientId")),
      client_secret: requireNotNullish(config("slack.clientSecret")),
      code,
      redirect_uri: config("url.slack.redirect"),
    });

    const botToken = result.access_token;
    const botScopes = result.scope?.split(",") ?? [];
    const slackUserId = result.authed_user?.id;
    const userAccessToken = result.authed_user?.access_token;
    const userScopes = result.authed_user?.scope?.split(",") ?? [];
    const teamId = result.team?.id;
    const teamName = result.team?.name;

    if (!botToken || !slackUserId || !userAccessToken || !teamId || !teamName) {
      throw new Error("Failed to retrieve tokens from Slack");
    }

    if (existingAuth) {
      // user has an existing auth, but the bot token is invalid
      // this updates the bot token for everyone in the user's workspace
      await updateSlackAuth(existingAuth.botId, botToken, botScopes);
    } else {
      const slackBotInfo = {
        botSlackId: teamId,
        botToken,
        slackWorkspaceId: teamId,
        slackWorkspaceName: teamName,
        scopes: botScopes,
      };
      const slackUserInfo = {
        userId: authInfo.user.id,
        slackUserId,
        userAccessToken,
        scopes: userScopes,
      };
      await insertSlackAuth(slackBotInfo, slackUserInfo);
    }

    const postMessageResult = await slackWebClient.chat.postMessage({
      text: "Hello! You have successfully connected your Slack account to Fountain.",
      channel: slackUserId,
      token: botToken,
    });

    if (!postMessageResult.ok) {
      throw new Error("Failed to send Slack message after inserting user");
    }

    return "success";
  } catch (error) {
    LOG.error("Error authenticating with Slack", error);
    return "error";
  }
};
