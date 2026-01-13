import {
  OwnerTransactionMapper,
  TransactionContext,
  TransferMapper,
} from "./mapTransaction";
import { ownerTransfers } from "@fountain/drizzle/src/database/schema";

export type OwnerTransferMapper = OwnerTransactionMapper &
  TransferMapper & {
    __typename: "OwnerTransfer";
  };

export const mapOwnerTransfer = ({
  tx,
  context,
}: {
  tx: typeof ownerTransfers.$inferSelect;
  context: TransactionContext;
}): OwnerTransferMapper => {
  return {
    __typename: "OwnerTransfer",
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
    // owner transaction specific fields
    nonce: tx.nonce,
    safeTxHash: tx.safeTxHash,
    // transfer specific fields
    transfer: {
      toAddress: tx.toAddress,
      amount: tx.amount,
      tokenAddress: tx.tokenAddress,
    },
  } as const;
};
