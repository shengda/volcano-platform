import { IncludedAutomationState } from "../types";
import {
  getAutomationCancelledLogs,
  getAutomationCreatedLogsBulk,
} from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { useQuery } from "@tanstack/react-query";

export interface ChainIdAndSafeAddresses {
  chainId: string;
  safeAddresses: Address[];
}

export function useGetAutomations(
  chainIdsAndSafeAddresses: ChainIdAndSafeAddresses[] | undefined,
  includedState?: IncludedAutomationState,
) {
  return useQuery({
    queryKey: [JSON.stringify(chainIdsAndSafeAddresses), includedState],
    queryFn: async () => {
      if (!chainIdsAndSafeAddresses) {
        return [];
      }
      const createdAutomations = (
        await Promise.all(
          chainIdsAndSafeAddresses.map(async (input) => {
            try {
              return await getAutomationCreatedLogsBulk({
                chainId: ChainId.ofStringOrThrow(input.chainId),
                safeAddresses: input.safeAddresses,
              });
            } catch (e) {
              console.error(e);
              return [];
            }
          }),
        )
      ).flat();

      let finalReturn = createdAutomations;

      // if we have included states to filter on, need to get cancelled automations
      if (includedState && includedState !== "all") {
        const allTaskIdsByChainId = createdAutomations.reduce(
          (acc, curr) => {
            acc[curr.chainId] = [...(acc[curr.chainId] || []), curr.taskId];
            return acc;
          },
          {} as Record<string, string[]>,
        );

        const cancelledAutomations = (
          await Promise.all(
            Object.entries(allTaskIdsByChainId).map(
              async ([chainId, taskIds]) => {
                return getAutomationCancelledLogs({
                  chainId: Number(chainId),
                  taskIds: taskIds
                    .filter((taskId) => TransactionHash.ofString(taskId))
                    .map((taskId) => TransactionHash.ofStringOrThrow(taskId)),
                });
              },
            ),
          )
        ).flat();
        const allCancelledTaskIds = cancelledAutomations.map(
          (automation) => automation.taskId,
        );

        if (includedState === "inactive") {
          finalReturn = createdAutomations.filter((automation) =>
            allCancelledTaskIds.includes(automation.taskId),
          );
        } else if (includedState === "active") {
          finalReturn = createdAutomations.filter(
            (automation) => !allCancelledTaskIds.includes(automation.taskId),
          );
        }
      }

      return finalReturn.sort(
        (a, b) => +b.blockNumber.toString() - +a.blockNumber.toString(),
      );
    },
  });
}
