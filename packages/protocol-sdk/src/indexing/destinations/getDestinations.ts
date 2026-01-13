import { getGraphQlClient } from "../../singletons/graphql";
import { getContractAddress } from "../..";
import { ChainId } from "../../types/ChainId";
import { Address } from "../../types/Address";
import {
  DESTINATION_ADDED_LOGS,
  DESTINATION_ADDED_LOGS_BULK,
  DESTINATION_REMOVED_LOGS,
  DESTINATION_REMOVED_LOGS_BULK,
} from "./docs";
import {
  DestinationAddedEvent,
  DestinationRemovedEvent,
  DestinationEventEnriched,
} from "./types";

const formatDestinationLogs = (
  events: DestinationAddedEvent[] | DestinationRemovedEvent[],
  chainId: ChainId,
  eventName: string,
): DestinationEventEnriched[] => {
  const spendingLimitPolicyAddress = getContractAddress(chainId, "spending");

  return events.map(
    (event: DestinationAddedEvent | DestinationRemovedEvent) => ({
      chainId: Number(chainId),
      ...event,
      address: spendingLimitPolicyAddress,
      eventName,
    }),
  ) as DestinationEventEnriched[];
};

export const getAllDestinations = async (
  groupId: string,
  tokenAddress: Address,
  chainId: ChainId,
): Promise<readonly Address[]> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));
  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const destinationAddresses = new Set<Address>();

  const [addDestinationResult, removeDestinationResult] = await Promise.all([
    client.request(DESTINATION_ADDED_LOGS, { groupId, tokenAddress }),
    client.request(DESTINATION_REMOVED_LOGS, { groupId, tokenAddress }),
  ]);

  const addDestinationEvents = addDestinationResult as {
    destinationAddeds: DestinationAddedEvent[];
  };
  const removeDestinationEvents = removeDestinationResult as {
    destinationRemoveds: DestinationRemovedEvent[];
  };

  const addDestinationLogs = formatDestinationLogs(
    addDestinationEvents.destinationAddeds,
    chainId,
    "DestinationAdded",
  );
  const removeDestinationLogs = formatDestinationLogs(
    removeDestinationEvents.destinationRemoveds,
    chainId,
    "DestinationRemoved",
  );

  type LatestRemoveStore = {
    [destinationAddress: string]: {
      blockNumber: number;
      transactionIndex: number;
    };
  };

  const latestRemoveStore: LatestRemoveStore = {};

  for (const log of removeDestinationLogs) {
    const destinationAddress = log.destination;
    const currentCacheData = latestRemoveStore[destinationAddress];

    if (
      !currentCacheData ||
      log.blockNumber > currentCacheData.blockNumber ||
      (log.blockNumber === currentCacheData.blockNumber &&
        log.transactionIndex > currentCacheData.transactionIndex)
    ) {
      latestRemoveStore[destinationAddress] = {
        blockNumber: log.blockNumber,
        transactionIndex: log.transactionIndex,
      };
    }
  }

  for (const log of addDestinationLogs) {
    const destinationAddress = log.destination;
    const latestRemoval = latestRemoveStore[destinationAddress];

    if (
      !latestRemoval ||
      log.blockNumber > latestRemoval.blockNumber ||
      (log.blockNumber === latestRemoval.blockNumber &&
        log.transactionIndex > latestRemoval.transactionIndex)
    ) {
      destinationAddresses.add(Address.ofStringOrThrow(destinationAddress));
    }
  }

  return Array.from(destinationAddresses);
};

export const getAllDestinationsBulk = async (
  groupIds: readonly string[],
  tokenAddresses: Address[],
  chainId: ChainId,
): Promise<Map<string, Map<string, Address[]>>> => {
  const client = getGraphQlClient(ChainId.ofIntOrThrow(BigInt(chainId)));
  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const [addDestinationResult, removeDestinationResult] = await Promise.all([
    client.request(DESTINATION_ADDED_LOGS_BULK, { groupIds, tokenAddresses }),
    client.request(DESTINATION_REMOVED_LOGS_BULK, { groupIds, tokenAddresses }),
  ]);

  const addDestinationEvents = addDestinationResult as {
    destinationAddeds: DestinationAddedEvent[];
  };
  const removeDestinationEvents = removeDestinationResult as {
    destinationRemoveds: DestinationRemovedEvent[];
  };

  const addDestinationLogs = formatDestinationLogs(
    addDestinationEvents.destinationAddeds,
    chainId,
    "DestinationAdded",
  );
  const removeDestinationLogs = formatDestinationLogs(
    removeDestinationEvents.destinationRemoveds,
    chainId,
    "DestinationRemoved",
  );

  const destinationsRemovedByGroupId = new Map<
    string,
    DestinationEventEnriched[]
  >();
  const destinationsAddedByGroupId = new Map<
    string,
    DestinationEventEnriched[]
  >();
  for (const removeDestinationEntry of removeDestinationLogs) {
    if (!destinationsRemovedByGroupId.get(removeDestinationEntry.groupId)) {
      destinationsRemovedByGroupId.set(removeDestinationEntry.groupId, []);
    }

    destinationsRemovedByGroupId
      .get(removeDestinationEntry.groupId)!
      .push(removeDestinationEntry);
  }

  for (const addDestinationEntry of addDestinationLogs) {
    if (!destinationsAddedByGroupId.get(addDestinationEntry.groupId)) {
      destinationsAddedByGroupId.set(addDestinationEntry.groupId, []);
    }

    destinationsAddedByGroupId
      .get(addDestinationEntry.groupId)!
      .push(addDestinationEntry);
  }

  type LatestRemoveStore = {
    [destinationAddress: string]: {
      blockNumber: number;
      transactionIndex: number;
    };
  };

  const latestRemoveStore: LatestRemoveStore = {};

  const getDestinationAddresses = (
    _removeDestinationLogs: DestinationEventEnriched[],
    _addDestinationLogs: DestinationEventEnriched[],
  ) => {
    const destinationAddresses = new Map<string, Address[]>();

    for (const log of _removeDestinationLogs) {
      const destinationAddress = log.destination;
      const currentCacheData = latestRemoveStore[destinationAddress];

      if (
        !currentCacheData ||
        log.blockNumber > currentCacheData.blockNumber ||
        (log.blockNumber === currentCacheData.blockNumber &&
          log.transactionIndex > currentCacheData.transactionIndex)
      ) {
        latestRemoveStore[destinationAddress] = {
          blockNumber: log.blockNumber,
          transactionIndex: log.transactionIndex,
        };
      }
    }

    for (const log of _addDestinationLogs) {
      const destinationAddress = log.destination;
      const latestRemoval = latestRemoveStore[destinationAddress];

      if (
        !latestRemoval ||
        log.blockNumber > latestRemoval.blockNumber ||
        (log.blockNumber === latestRemoval.blockNumber &&
          log.transactionIndex > latestRemoval.transactionIndex)
      ) {
        const token = log.token.toLowerCase();
        if (!destinationAddresses.has(token)) {
          destinationAddresses.set(token, []);
        }
        destinationAddresses
          .get(token)!
          .push(Address.ofStringOrThrow(destinationAddress));
      }
    }
    return destinationAddresses;
  };

  return new Map(
    groupIds.map((groupId) => [
      groupId,
      getDestinationAddresses(
        destinationsRemovedByGroupId.get(groupId) ?? [],
        destinationsAddedByGroupId.get(groupId) ?? [],
      ),
    ]),
  );
};
