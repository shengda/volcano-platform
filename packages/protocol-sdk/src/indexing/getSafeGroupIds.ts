import { AbiCoder } from "ethers";
import { getProvider } from "../singletons";
import {
  POLICIES_DEPLOYMENT_BLOCK,
  getContractAddress,
  policyManagerInterface,
} from "..";

import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();

/**
 * Retrieves the groupId's associated with a given safe address and chain.
 * @param safeAddress - The safe address to run the indexer against.
 * @param chainId - The chain ID.
 * @returns An array of groupId's.
 * @throws Error if provider is not found.
 */
export const getSafeGroupIds__DoNotUse = async (
  safeAddress: Address,
  chainId: ChainId,
): Promise<readonly string[]> => {
  const moduleAddress = getContractAddress(chainId, "policyManager");
  const provider = getProvider(chainId);
  if (!provider) {
    throw new Error("Provider not found");
  }

  const groupIds = new Set<string>();
  const FROM_BLOCK = POLICIES_DEPLOYMENT_BLOCK[chainId.toString()] || 0;

  const addGroupToSafeTopics = policyManagerInterface.encodeFilterTopics(
    "AddedGroupToSafe",
    [null, safeAddress],
  );

  const removeGroupFromSafeTopics = policyManagerInterface.encodeFilterTopics(
    "RemovedGroupFromSafe",
    [null, safeAddress],
  );

  const addGroupLogsPromise = provider.getLogs({
    address: moduleAddress,
    topics: addGroupToSafeTopics,
    fromBlock: FROM_BLOCK,
  });

  const removeGroupLogsPromise = provider.getLogs({
    address: moduleAddress,
    topics: removeGroupFromSafeTopics,
    fromBlock: FROM_BLOCK,
  });

  const [addGroupLogs, removeGroupLogs] = await Promise.all([
    addGroupLogsPromise,
    removeGroupLogsPromise,
  ]);

  type LatestRemoveStore = {
    [groupId: string]: {
      block: number;
      index: number;
    };
  };

  const latestRemoveStore: LatestRemoveStore = {};

  for (let i = 0; i < removeGroupLogs.length; i++) {
    const log = removeGroupLogs[i];
    if (log === undefined) continue;

    const { topics, blockNumber, index } = log;
    if (topics[1] === undefined)
      throw new Error("Illegal state: topic[1] undefined!");

    const groupId: string = defaultAbiCoder.decode(["bytes32"], topics[1])[0];

    const currentCacheData = latestRemoveStore[groupId];
    if (!currentCacheData) {
      latestRemoveStore[groupId] = {
        block: blockNumber,
        index: index,
      };
      continue;
    }

    const isLaterBlock = blockNumber > currentCacheData.block;
    const isLaterIndex =
      blockNumber === currentCacheData.block && index > currentCacheData.index;
    if (isLaterBlock || isLaterIndex) {
      latestRemoveStore[groupId] = {
        block: blockNumber,
        index: index,
      };
    }
  }

  for (let i = 0; i < addGroupLogs.length; i++) {
    const log = addGroupLogs[i];
    if (log === undefined) {
      continue;
    }

    const { topics, blockNumber, index } = log;
    if (topics[1] === undefined)
      throw new Error("Illegal state: topic[1] undefined!");

    const groupId: string = defaultAbiCoder.decode(["bytes32"], topics[1])[0];

    const latestRemoval = latestRemoveStore[groupId];
    if (
      latestRemoval === undefined ||
      blockNumber > latestRemoval.block ||
      (blockNumber === latestRemoval.block && index > latestRemoval.index)
    ) {
      groupIds.add(groupId);
    }
  }

  return Array.from(groupIds);
};
