import {
  DelegateTransactionMapper,
  TransactionContext,
} from "./mapTransaction";
import { delegateSmartContractTransactions } from "@fountain/drizzle/src/database/schema";

export type DelegateSmartContractTransactionMapper =
  DelegateTransactionMapper & {
    __typename: "DelegateSmartContractTransaction";
  };

export const mapDelegateSmartContractTransaction = ({
  tx,
  context,
}: {
  tx: typeof delegateSmartContractTransactions.$inferSelect;
  context: TransactionContext;
}): DelegateSmartContractTransactionMapper => {
  return {
    __typename: "DelegateSmartContractTransaction",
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
  } as const;
};
