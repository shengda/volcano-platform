import { Address } from "../../types/Address";
import { TransactionHash } from "../../types/TransactionHash";

type BaseDestinationEvent = {
  id: string;
  groupId: string;
  token: string;
  destination: string;
  blockNumber: number;
  transactionIndex: number;
  transactionHash: TransactionHash;
};

export type DestinationAddedEvent = BaseDestinationEvent & {
  eventName: "DestinationAdded";
};

export type DestinationRemovedEvent = BaseDestinationEvent & {
  eventName: "DestinationRemoved";
};

export type DestinationEventEnriched = (
  | DestinationAddedEvent
  | DestinationRemovedEvent
) & {
  chainId: number;
  address: Address;
};
