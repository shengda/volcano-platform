import { config } from "../../config";
import { getSlackAuthsByWalletAddresses } from "../../integrations/database/getSlackAuth";
import type { TransactionSlackMsgData } from "../../integrations/slackWebClient";
import { sendSlackMessageToUser } from "../../integrations/slackWebClient";
import { getSafeOrganizationId } from "../../safe/database/getSafeOrganizationId";
import { getSafeOwners } from "../../safe/util/getSafeOwners";
import { NotifyingFor } from "../types";
import { mapTransfers } from "../utils/mapTransfers";
import { getSafeIntentUrl } from "../utils/urls";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { getDetailsFromTxHash } from "@fountain/protocol-sdk/src/indexing/getExecutedAutomationsDetails";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { format } from "date-fns";

const frontendBaseUrl = config("url.frontend");

type TransactionSlackMsgArgs = {
  chainId: ChainId;
  type: NotifyingFor;
  uniqueId: TransactionHash;
  txHash: TransactionHash;
  safeAddress: Address;
};
export const sendTransactionExecutionSlackMsg = async ({
  chainId,
  type,
  uniqueId,
  txHash,
  safeAddress,
}: TransactionSlackMsgArgs) => {
  const executionDetails = await getDetailsFromTxHash({
    txHash,
    chainId,
    safeAddress,
  });

  if (!executionDetails) {
    throw new Error(`No execution details found for hash ${txHash}`);
  }

  const safeOwners = await getSafeOwners(chainId, safeAddress);
  if (!safeOwners?.length) {
    throw new Error(`No owners found for safe ${safeAddress}`);
  }
  const safeOrgId = await getSafeOrganizationId(safeAddress, chainId);
  if (!safeOrgId) {
    throw new Error(`No organization found for safe ${safeAddress}`);
  }

  const timestampText = executionDetails?.blockTimestamp
    ? format(
        Number(executionDetails.blockTimestamp) * 1000,
        "EEEE, MMMM do, yyyy HH:mm:ss",
      )
    : "Unknown date";

  const toSlackAuths = await getSlackAuthsByWalletAddresses(
    [...safeOwners],
    safeOrgId,
  );

  // Maps raw data and addresses to human readable data
  const mappedOutgoingTransfers = await mapTransfers(
    executionDetails.outgoingTransfers,
    safeOrgId,
    chainId,
  );
  const mappedIncomingTransfers = await mapTransfers(
    executionDetails.incomingTransfers,
    safeOrgId,
    chainId,
  );

  let safeIntentUrl;
  if (type === "intentAction") {
    safeIntentUrl = await getSafeIntentUrl({
      safeIntentHash: uniqueId,
      safeOrgId,
    });
  }

  for (const toSlackAuth of toSlackAuths) {
    const slackData: TransactionSlackMsgData = {
      toId: toSlackAuth.slackUserId,
      botToken: toSlackAuth.botToken,
      template: "tx-execution-notification-slack",
      variables: {
        timestampText,
        gasFee: executionDetails.gasFee,
        outgoingTransfers: mappedOutgoingTransfers ?? [],
        incomingTransfers: mappedIncomingTransfers ?? [],
        automationUrl:
          type === "automation"
            ? new URL(
                `organization/${safeOrgId}/automations/${safeAddress}-${uniqueId}-${chainId}`,
                frontendBaseUrl,
              ).toString()
            : requireNotNullish(safeIntentUrl),
      },
    };
    try {
      await sendSlackMessageToUser(slackData);
    } catch (error) {
      LOG.error(
        `Error sending Slack message to user ${toSlackAuth.slackUserId}: ${error}`,
      );
    }
  }
};
