import { Address } from "../../types/Address";
import { TransactionHash } from "../../types/TransactionHash";

export type SwapLimitData = {
  outputToken: string;
  inputTokenAmount: bigint;
  timePeriod: number;
};

export type SwapLimitsSetEvent = {
  id: string;
  groupId: string;
  inputToken: string;
  limitHash: string;
  swapLimits: SwapLimitData[];
  blockNumber: number;
  transactionIndex: number;
  transactionHash: TransactionHash;
};

export type SwapLimitsSetEventEnriched = SwapLimitsSetEvent & {
  chainId: number;
  address: Address;
  eventName: "SwapLimitsSet";
};
