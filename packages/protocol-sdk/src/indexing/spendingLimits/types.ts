import { Address } from "../../types/Address";
import { TransactionHash } from "../../types/TransactionHash";

export type SpendingLimitData = {
  valueLimit: bigint;
  timePeriod: number;
  approvals: number;
};

export type SpendingLimitsSetEvent = {
  id: string;
  groupId: string;
  tokenAddress: Address;
  spendingLimitHash: string;
  spendingLimits: SpendingLimitData[];
  blockNumber: number;
  transactionIndex: number;
  transactionHash: TransactionHash;
};

export type SpendingLimitsSetEventEnriched = SpendingLimitsSetEvent & {
  chainId: number;
  address: Address;
  eventName: "SpendingLimitsSet";
};
