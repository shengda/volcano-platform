import type { FormattedTransferDetails } from "../notification/interfaces";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { WebClient } from "@slack/web-api";
import { readFileSync } from "fs";
import nunjucks from "nunjucks";
import path from "path";

export const slackWebClient = new WebClient();

export type BaseSlackMsgData = Readonly<{
  toId: string;
  botToken: string;
}>;

export type TransactionSlackMsgData = Readonly<
  BaseSlackMsgData &
    Readonly<{
      template: "tx-execution-notification-slack";
      variables: Readonly<{
        timestampText: string;
        gasFee: string;
        outgoingTransfers: FormattedTransferDetails[];
        incomingTransfers: FormattedTransferDetails[];
        automationUrl: string;
      }>;
    }>
>;

// Add more types here as needed
export type SlackMsgData = Readonly<TransactionSlackMsgData>;

export const sendSlackMessageToUser = async (slackMsgData: SlackMsgData) => {
  try {
    const templatePath = path.join(__dirname, "./templates/");
    const msgTxt = readFileSync(
      path.join(templatePath, `${slackMsgData.template}.txt`),
      "utf-8",
    );

    // replace placeholders with actual values
    const msgTxtWithPlaceholders = nunjucks.renderString(
      msgTxt,
      slackMsgData.variables,
    );
    const result = await slackWebClient.chat.postMessage({
      text: msgTxtWithPlaceholders,
      channel: slackMsgData.toId,
      token: slackMsgData.botToken,
    });

    if (!result.ok) {
      throw new Error(
        `Failed to send message to Slack user ${slackMsgData.toId}: ${result.error}`,
      );
    }
  } catch (error) {
    LOG.error(`Error sending Slack message: ${error}`);
  }
};
