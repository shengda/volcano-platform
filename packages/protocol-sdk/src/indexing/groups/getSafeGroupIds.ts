import { Address } from "../../types/Address";
import { ChainId } from "../../types/ChainId";
import { getGraphQlClient } from "../../singletons/graphql";
import { ADDED_GROUP_TO_SAFES, REMOVED_GROUP_FROM_SAFES } from "./docs";

export const getSafeGroupIds = async (
  safeAddress: Address,
  chainId: ChainId,
) => {
  const client = getGraphQlClient(chainId);
  const groupIds = new Set<string>();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const addedPromise: Promise<any> = client.request(ADDED_GROUP_TO_SAFES, {
    safeAddress,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const removedPromise: Promise<any> = client.request(
    REMOVED_GROUP_FROM_SAFES,
    {
      safeAddress,
    },
  );

  const [
    { addedGroupToSafes: addGroupLogs },
    { removedGroupFromSafes: removeGroupLogs },
  ] = await Promise.all([addedPromise, removedPromise]);

  type LatestRemoveStore = {
    [groupId: string]: {
      block: number;
      index: number;
    };
  };

  const latestRemoveStore: LatestRemoveStore = {};

  for (let i = 0; i < removeGroupLogs?.length; i++) {
    const log = removeGroupLogs[i];
    if (log === undefined) continue;

    const { groupId, blockNumber, index } = log;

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

  for (let i = 0; i < addGroupLogs?.length; i++) {
    const log = addGroupLogs[i];
    if (log === undefined) {
      continue;
    }

    const { groupId, blockNumber, index } = log;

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
