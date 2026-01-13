import { TransactionHash } from "../types/TransactionHash";

export type DelegateTxExecutionEvent = {
  id: string;
  safe: string;
  delegate: string;
  delegateTxHash: string;
  blockNumber: string;
  blockTimestamp: string;
  transactionHash: TransactionHash;
};
