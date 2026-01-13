import { OwnerTransactionMapper, TransactionContext } from "./mapTransaction";
import { safeOwnershipTransactions } from "@fountain/drizzle/src/database/schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export type SafeOwnershipUpdateTransactionMapper = OwnerTransactionMapper & {
  __typename: "SafeOwnershipUpdateTransaction";
  ownersToAdd?: Address[];
  ownersToRemove?: Address[];
  newThreshold?: number;
};

export function mapSafeOwnershipUpdateTransaction({
  tx,
  context,
}: {
  tx: typeof safeOwnershipTransactions.$inferSelect;
  context: TransactionContext;
}): SafeOwnershipUpdateTransactionMapper {
  return {
    __typename: "SafeOwnershipUpdateTransaction",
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
    // safe ownership update specific fields
    ownersToAdd: tx.ownersToAdd ?? undefined,
    ownersToRemove: tx.ownersToRemove ?? undefined,
    newThreshold: tx.newThreshold ?? undefined,
  };
}
