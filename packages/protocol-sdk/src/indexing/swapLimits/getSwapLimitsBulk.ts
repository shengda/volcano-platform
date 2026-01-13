import { DEACTIVATED_VALUE } from "../../policies";
import { ChainId } from "../../types/ChainId";
import { Address } from "../../types/Address";
import { getGraphQlClient } from "../../singletons/graphql";
import { getContractAddress } from "../..";
import {
  SwapLimit,
  SwapLimitSchema,
  SwapLimitTupleType,
} from "../../policies/swap-limit-policy";
import { SWAP_LIMITS_SET_LOGS_BULK } from "./docs";
import { SwapLimitsSetEventEnriched } from "./types";
import { AbiCoder } from "ethers";

const abiCoder = AbiCoder.defaultAbiCoder();

const formatSwapLimitsLogs = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  result: any,
  chainId: ChainId,
): SwapLimitsSetEventEnriched[] => {
  const swapLimitPolicyAddress = getContractAddress(chainId, "swapLimitPolicy");
  return result?.swapLimitsSets?.map((event) => ({
    chainId: Number(chainId),
    ...event,
    swapLimits: (() => {
      const limitsDecoded = abiCoder.decode(
        [`${SwapLimitTupleType}[]`],
        event.limits,
      );

      return limitsDecoded[0].map((innerLim) => ({
        inputTokenAmount: innerLim[0],
        outputToken: innerLim[1],
        timePeriod: innerLim[2],
      }));
    })(),
    address: swapLimitPolicyAddress,
    eventName: "SwapLimitsSet",
  })) as SwapLimitsSetEventEnriched[];
};

export const getAllSwapLimitsBulk = async (
  groupIds: readonly string[],
  chainId: ChainId,
): Promise<Map<string, Map<Address, SwapLimit[]>>> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));
  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const result = await client.request(SWAP_LIMITS_SET_LOGS_BULK, {
    groupIds,
  });
  const ungroupedSwapLimitsLogs = formatSwapLimitsLogs(result, chainId);

  const resultsGroupedById = new Map<string, SwapLimitsSetEventEnriched[]>();
  for (const log of ungroupedSwapLimitsLogs) {
    if (!resultsGroupedById.has(log.groupId)) {
      resultsGroupedById.set(log.groupId, []);
    }
    resultsGroupedById.get(log.groupId)?.push(log);
  }

  const groupIdToSwapLimits = new Map<string, Map<Address, SwapLimit[]>>();
  for (const [groupId, swapLimitsLogs] of resultsGroupedById) {
    const swapLimitsForGroupId = new Map<Address, SwapLimit[] | null>(); // null if deactivated
    // Process logs in reverse order to get the latest state
    for (let i = swapLimitsLogs.length - 1; i >= 0; i--) {
      const log = swapLimitsLogs[i] as SwapLimitsSetEventEnriched;
      const inputToken = Address.ofStringOrThrow(log.inputToken);

      if (swapLimitsForGroupId.has(inputToken)) continue;

      if (log.limitHash === DEACTIVATED_VALUE) {
        swapLimitsForGroupId.set(inputToken, null);
        continue;
      }

      const parsedSwapLimits = log.swapLimits.map((limit) =>
        SwapLimitSchema.parse({
          outputToken: limit.outputToken,
          inputTokenAmount: limit.inputTokenAmount,
          timePeriod: limit.timePeriod,
        }),
      );

      swapLimitsForGroupId.set(inputToken, parsedSwapLimits);
    }

    // Filter out deactivated swap limits
    for (const [inputToken, limits] of swapLimitsForGroupId) {
      if (limits === null) {
        swapLimitsForGroupId.delete(inputToken);
      }
    }
    groupIdToSwapLimits.set(
      groupId,
      swapLimitsForGroupId as Map<Address, SwapLimit[]>,
    );
  }

  return groupIdToSwapLimits;
};
