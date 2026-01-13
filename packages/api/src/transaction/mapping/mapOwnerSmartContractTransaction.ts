import { OwnerTransactionMapper, TransactionContext } from "./mapTransaction";
import { ownerSmartContractTransactions } from "@fountain/drizzle/src/database/schema";

export type OwnerSmartContractTransactionMapper = OwnerTransactionMapper & {
  __typename: "OwnerSmartContractTransaction";
};

export const mapOwnerSmartContractTransaction = ({
  tx,
  context,
}: {
  tx: typeof ownerSmartContractTransactions.$inferSelect;
  context: TransactionContext;
}): OwnerSmartContractTransactionMapper => {
  return {
    __typename: "OwnerSmartContractTransaction",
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
