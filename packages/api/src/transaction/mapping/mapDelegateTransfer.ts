import {
  DelegateTransactionMapper,
  TransactionContext,
  TransferMapper,
} from "./mapTransaction";
import { delegateTransfers } from "@fountain/drizzle/src/database/schema";

export type DelegateTransferMapper = DelegateTransactionMapper &
  TransferMapper & {
    __typename: "DelegateTransfer";
  };

export const mapDelegateTransfer = ({
  tx,
  context,
}: {
  tx: typeof delegateTransfers.$inferSelect;
  context: TransactionContext;
}): DelegateTransferMapper => {
  return {
    __typename: "DelegateTransfer",
    // base transaction fields
    transactionId: tx.id,
    safeId: tx.safeId,
    safeAddress: context.safe.address,
    chainId: context.safe.chainId,
    txData: {
      to: tx.to,
      value: tx.value,
      data: tx.data,
      operation: tx.operation,
    },
    createdById: tx.createdBy,
    createdAt: tx.createdAt,
    context: context,
    // delegate transaction specific fields
    delegateAddress: tx.delegate,
    groupId: tx.groupId,
    transactionIndex: tx.transactionIndex,
    delegateTxHash: tx.delegateTxHash,
    // transfer specific fields
    transfer: {
      toAddress: tx.toAddress,
      amount: tx.amount,
      tokenAddress: tx.tokenAddress,
    },
  } as const;
};
