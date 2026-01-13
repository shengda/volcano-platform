import { TransactionHash } from "../../types/TransactionHash";

export type DelegateTxExecutionEvent = {
  id: string;
  safeAddress: string;
  delegateTxHash: string;
  transactionHash: TransactionHash;
  blockNumber: string;
  blockTimestamp: string;
  eventName: "DelegateTxExecutionSuccess" | "DelegateTxExecutionFailure";
};
