import { OwnerTransactionMapper, TransactionContext } from "./mapTransaction";
import { rejectTransactions } from "@fountain/drizzle/src/database/schema";

export type RejectTransactionMapper = OwnerTransactionMapper & {
  __typename: "RejectTransaction";
};

export const mapRejectTransaction = ({
  tx,
  context,
}: {
  tx: typeof rejectTransactions.$inferSelect;
  context: TransactionContext;
}): RejectTransactionMapper => {
  return {
    __typename: "RejectTransaction",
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
  } as const;
};
