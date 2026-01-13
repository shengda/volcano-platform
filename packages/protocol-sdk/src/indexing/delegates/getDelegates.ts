import { getGraphQlClient } from "../../singletons/graphql";
import { getContractAddress } from "../..";
import { ChainId } from "../../types/ChainId";
import { Address } from "../../types/Address";
import {
  ADDED_DELEGATE_TO_GROUP_LOGS,
  REMOVED_DELEGATE_FROM_GROUP_LOGS,
} from "./docs";
import { AddedDelegateEvent, RemovedDelegateEvent } from "./types";

const formatDelegateLogs = (
  events: AddedDelegateEvent[] | RemovedDelegateEvent[],
  chainId: ChainId,
  eventName: string,
) => {
  const policyManagerAddress = getContractAddress(chainId, "policyManager");

  return events.map((event: AddedDelegateEvent | RemovedDelegateEvent) => ({
    chainId: Number(chainId),
    ...event,
    address: policyManagerAddress,
    eventName,
  }));
};

export const getAllDelegates = async (
  groupId: string,
  chainId: ChainId,
): Promise<readonly Address[]> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));

  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const delegateAddresses = new Set<Address>();

  const [addDelegateResult, removeDelegateResult] = await Promise.all([
    client.request(ADDED_DELEGATE_TO_GROUP_LOGS, { groupId }),
    client.request(REMOVED_DELEGATE_FROM_GROUP_LOGS, { groupId }),
  ]);

  const addDelegateEvents = addDelegateResult as {
    addedDelegateToGroups: AddedDelegateEvent[];
  };
  const removeDelegateEvents = removeDelegateResult as {
    removedDelegateFromGroups: RemovedDelegateEvent[];
  };

  const addDelegateLogs = formatDelegateLogs(
    addDelegateEvents.addedDelegateToGroups,
    chainId,
    "AddedDelegateToGroup",
  );
  const removeDelegateLogs = formatDelegateLogs(
    removeDelegateEvents.removedDelegateFromGroups,
    chainId,
    "RemovedDelegateFromGroup",
  );

  type LatestRemoveStore = {
    [delegateAddress: string]: {
      blockNumber: number;
      transactionIndex: number;
    };
  };

  const latestRemoveStore: LatestRemoveStore = {};

  for (const log of removeDelegateLogs) {
    const delegateAddress = log.delegate;
    const currentCacheData = latestRemoveStore[delegateAddress];

    if (
      !currentCacheData ||
      log.blockNumber > currentCacheData.blockNumber ||
      (log.blockNumber === currentCacheData.blockNumber &&
        log.transactionIndex > currentCacheData.transactionIndex)
    ) {
      latestRemoveStore[delegateAddress] = {
        blockNumber: log.blockNumber,
        transactionIndex: log.transactionIndex,
      };
    }
  }

  for (const log of addDelegateLogs) {
    const delegateAddress = log.delegate;
    const latestRemoval = latestRemoveStore[delegateAddress];

    if (
      !latestRemoval ||
      log.blockNumber > latestRemoval.blockNumber ||
      (log.blockNumber === latestRemoval.blockNumber &&
        log.transactionIndex > latestRemoval.transactionIndex)
    ) {
      delegateAddresses.add(Address.ofStringOrThrow(delegateAddress));
    }
  }

  return Array.from(delegateAddresses);
};
