import { Address } from "../../types/Address";
import { TransactionHash } from "../../types/TransactionHash";

type BaseDelegateEvent = {
  id: string;
  groupId: string;
  delegate: string;
  blockNumber: number;
  transactionIndex: number;
  transactionHash: TransactionHash;
};

export type AddedDelegateEvent = BaseDelegateEvent & {
  eventName: "AddedDelegateToGroup";
};

export type RemovedDelegateEvent = BaseDelegateEvent & {
  eventName: "RemovedDelegateFromGroup";
};

export type DelegateEventEnriched = (
  | AddedDelegateEvent
  | RemovedDelegateEvent
) & {
  chainId: number;
  address: Address;
};
