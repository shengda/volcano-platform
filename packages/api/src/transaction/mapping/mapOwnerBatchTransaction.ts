import { OwnerTransactionMapper, TransactionContext } from "./mapTransaction";
import { ownerSmartContractTransactions } from "@fountain/drizzle/src/database/schema";

export type OwnerBatchTransactionMapper = OwnerTransactionMapper & {
  __typename: "OwnerBatchTransaction";
};

export const mapOwnerBatchTransaction = ({
  tx,
  context,
}: {
  tx: typeof ownerSmartContractTransactions.$inferSelect;
  context: TransactionContext;
}): OwnerBatchTransactionMapper => {
  return {
    __typename: "OwnerBatchTransaction",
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
