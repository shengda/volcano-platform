import type {
  IntentCompletedDetailsResolvers,
  AutomationExecutionDetailsRes,
} from "./../../graphql/generated/types.generated";
import { getAutomationExecutedLogs } from "@fountain/protocol-sdk";
import { getDetailsFromTxHash } from "@fountain/protocol-sdk/src/indexing/getExecutedAutomationsDetails";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";

export const IntentCompletedDetails: IntentCompletedDetailsResolvers = {
  twapExecutionStats: async (result: {
    initialRemovalStats?: AutomationExecutionDetailsRes | null;
  }) => {
    if (!result.initialRemovalStats) return [];
    const taskId = TransactionHash.ofString(
      result.initialRemovalStats.taskId ?? "",
    );
    const safeAddress = result.initialRemovalStats.safeAddress;
    const chainId = result.initialRemovalStats.chainId;

    if (!taskId || chainId === undefined || chainId === null || !safeAddress)
      return [];

    const logsForTaskId = await getAutomationExecutedLogs({
      taskId,
      chainId: Number(chainId),
    });
    const transactionHashes = logsForTaskId.map((log) => log.transactionHash);

    return Promise.all(
      transactionHashes.map(
        async (txHash) =>
          await getDetailsFromTxHash({ txHash, safeAddress, chainId }),
      ),
    );
  },
};
