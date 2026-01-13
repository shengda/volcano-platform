import { getGraphQlClient } from "../../singletons/graphql";
import { getContractAddress } from "../..";
import { ChainId } from "../../types/ChainId";
import { Address } from "../../types/Address";
import {
  ADDED_DELEGATE_TO_GROUP_LOGS_BULK,
  REMOVED_DELEGATE_FROM_GROUP_LOGS_BULK,
} from "./docs";
import {
  AddedDelegateEvent,
  DelegateEventEnriched,
  RemovedDelegateEvent,
} from "./types";

const formatDelegateLogs = (
  events: AddedDelegateEvent[] | RemovedDelegateEvent[],
  chainId: ChainId,
  eventName: string,
) => {
  const policyManagerAddress = getContractAddress(chainId, "policyManager");

  return events.map(
    (
      event: AddedDelegateEvent | RemovedDelegateEvent,
    ): DelegateEventEnriched => ({
      chainId: Number(chainId),
      ...event,
      address: policyManagerAddress,
      eventName: eventName as
        | "AddedDelegateToGroup"
        | "RemovedDelegateFromGroup",
    }),
  );
};

const groupDelegatesByGroupId = (delegateLogs: DelegateEventEnriched[]) => {
  return delegateLogs.reduce(
    (acc, log) => {
      if (!acc[log.groupId]) {
        acc[log.groupId] = [];
      }

      acc[log.groupId]!.push(log);

      return acc;
    },
    {} as Record<string, DelegateEventEnriched[]>,
  );
};

export const getAllDelegatesBulk = async (
  groupIds: readonly string[],
  chainId: ChainId,
): Promise<Map<string, Address[]>> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));

  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const [addDelegateResult, removeDelegateResult] = await Promise.all([
    client.request(ADDED_DELEGATE_TO_GROUP_LOGS_BULK, { groupIds }),
    client.request(REMOVED_DELEGATE_FROM_GROUP_LOGS_BULK, { groupIds }),
  ]);

  const addDelegateEvents = addDelegateResult as {
    addedDelegateToGroups: AddedDelegateEvent[];
  };
  const removeDelegateEvents = removeDelegateResult as {
    removedDelegateFromGroups: RemovedDelegateEvent[];
  };

  const _addDelegateLogs = formatDelegateLogs(
    addDelegateEvents.addedDelegateToGroups,
    chainId,
    "AddedDelegateToGroup",
  );

  const addDelegateLogsByGroupId = groupDelegatesByGroupId(_addDelegateLogs);

  const _removeDelegateLogs = formatDelegateLogs(
    removeDelegateEvents.removedDelegateFromGroups,
    chainId,
    "RemovedDelegateFromGroup",
  );

  const removeDelegateLogsByGroupId =
    groupDelegatesByGroupId(_removeDelegateLogs);

  type LatestRemoveStore = {
    [delegateAddress: string]: {
      blockNumber: number;
      transactionIndex: number;
    };
  };

  const delegateAddressesByGroupId = new Map<string, Address[]>();
  const latestRemoveStore: LatestRemoveStore = {};

  for (const groupId in addDelegateLogsByGroupId) {
    const delegateAddresses = new Set<Address>();
    const removeDelegateLogs = removeDelegateLogsByGroupId[groupId] || [];
    const addDelegateLogs = addDelegateLogsByGroupId[groupId] || [];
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

    delegateAddressesByGroupId.set(groupId, Array.from(delegateAddresses));
  }

  return delegateAddressesByGroupId;
};
